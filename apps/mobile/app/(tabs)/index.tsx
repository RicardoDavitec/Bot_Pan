import { useState, useRef, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  Linking,
  ActivityIndicator,
  ScrollView,
  AppState,
} from 'react-native';
import * as Location from 'expo-location';
import { Audio } from 'expo-av';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  audioConsentUndecided,
  auth,
  hasAudioConsent,
  sendPanicEvent,
  panicEvents,
  type NotificationStatusItem,
  type PanicEventReceived,
} from '@/lib/api';
import { uploadPanicAudioOrQueue } from '@/lib/panic-audio-queue';
import { canTriggerOwnAlert } from '@/lib/user-profile';
import { requestLocationPermission, requestMicrophonePermission } from '@/lib/permissions';
import { colors, spacing, radius, typography, cardStyle, shadows } from '@/lib/theme';
import { useFocusEffect } from 'expo-router';
import {
  getDisguiseMode,
  getHealthModeEnabled,
  getHealthRiskProfile,
  subscribeDisguiseMode,
  subscribeHealthMode,
  subscribeHealthRiskProfile,
} from '@/lib/settings';
import { camouflageCopy } from '@/lib/camouflage-copy';
import { deliveryLine, deliveryOf, emergencyNumber, nobodyReached } from '@/lib/delivery-status';
import { audioRecordSeconds, fetchCoverageCapabilities } from '@/lib/coverage-capabilities';
import {
  PANIC_ACTIVE_EVENT_ID_KEY,
  PANIC_ACTIVE_KEY,
} from '@/lib/panic-tracking/constants';
import { getPendingSubEventCount } from '@/lib/panic-tracking/offline-queue';
import { drainPanicSubEventQueue } from '@/lib/panic-tracking/send-sub-event';
import { getPanicTrackingState } from '@/lib/panic-tracking/state';
import {
  reconcilePanicSubEventTracking,
  startPanicSubEventTracking,
  stopPanicSubEventTracking,
} from '@/lib/panic-tracking/task';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
const COUNTDOWN_SECONDS = 3;
const STATUS_REFRESH_MS = 5_000;
const HEALTH_RISK_LABEL: Record<'LOW' | 'MEDIUM' | 'HIGH', string> = {
  LOW: 'Baixo',
  MEDIUM: 'Medio',
  HIGH: 'Alto',
};

export default function PanicScreen() {
  const marca = useMarcaManutencao();
  const [noOwnAlert, setNoOwnAlert] = useState<boolean | null>(null);
  const [phase, setPhase] = useState<'idle' | 'confirm' | 'recording' | 'sending' | 'status'>('idle');
  const [countdown, setCountdown] = useState(COUNTDOWN_SECONDS);
  const [recordSecondsLeft, setRecordSecondsLeft] = useState(30);
  const recordSecondsRef = useRef(30);
  const [statusList, setStatusList] = useState<NotificationStatusItem[]>([]);
  const [lastEventId, setLastEventId] = useState<string | null>(null);
  const [lastEvent, setLastEvent] = useState<PanicEventReceived | null>(null);
  const [eventStatus, setEventStatus] = useState<'OPEN' | 'CLOSED' | null>(null);
  const [statusLoading, setStatusLoading] = useState(false);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const recordingRef = useRef<Audio.Recording | null>(null);
  const statusPollRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const submittingRef = useRef(false);
  const audioConsentRef = useRef(false);
  const audioConsentAskedRef = useRef(false);
  const panicSwitchOnRef = useRef(false);
  const [panicSwitchOn, setPanicSwitchOn] = useState(false);
  const [subCycleStatus, setSubCycleStatus] = useState('Interruptor desativado.');
  const [disguiseMode, setDisguiseMode] = useState(false);
  const [healthModeEnabled, setHealthModeEnabled] = useState(false);
  const [healthRiskProfile, setHealthRiskProfile] = useState<'LOW' | 'MEDIUM' | 'HIGH'>('HIGH');
  const [titularService, setTitularService] = useState<'PANIC' | 'HEALTH' | 'BOTH'>('PANIC');

  const refreshSubCycleStatus = useCallback(async (eventId?: string | null) => {
    const tracking = await getPanicTrackingState();
    const pending = await getPendingSubEventCount(eventId ?? tracking.eventId);

    if (tracking.lastError) {
      setSubCycleStatus(tracking.lastError);
      return;
    }
    if (pending > 0) {
      setSubCycleStatus(`Sem conexao. ${pending} sub-evento(s) em fila.`);
      return;
    }
    if (tracking.lastRejectReason) {
      setSubCycleStatus(`GPS: ${tracking.lastRejectReason}. Tentando novamente...`);
      return;
    }
    if (tracking.active) {
      const sent = tracking.subEventsSent ?? 0;
      setSubCycleStatus(
        sent > 0
          ? `Rastreio ativo (${sent} atualizacao(oes) enviadas). Funciona em segundo plano.`
          : 'Rastreio GPS ativo. Enviando localizacao a cada 30s ou 15m.',
      );
      return;
    }
    setSubCycleStatus('Interruptor desativado.');
  }, []);

  useFocusEffect(
    useCallback(() => {
      auth.me()
        .then((u) => {
          setNoOwnAlert(!canTriggerOwnAlert(u));
          const service = u.service === 'HEALTH' || u.service === 'BOTH' ? u.service : 'PANIC';
          setTitularService(service);
          audioConsentRef.current = hasAudioConsent(u);
          if (canTriggerOwnAlert(u) && audioConsentUndecided(u) && !audioConsentAskedRef.current) {
            audioConsentAskedRef.current = true;
            askAudioConsent();
          }
        })
        .catch(() => setNoOwnAlert(false));
      getDisguiseMode().then(setDisguiseMode).catch(() => {});
      getHealthModeEnabled().then(setHealthModeEnabled).catch(() => {});
      getHealthRiskProfile().then(setHealthRiskProfile).catch(() => {});
      const unsub = subscribeDisguiseMode(setDisguiseMode);
      const unsubHealth = subscribeHealthMode(setHealthModeEnabled);
      const unsubRisk = subscribeHealthRiskProfile(setHealthRiskProfile);
      return () => {
        unsub();
        unsubHealth();
        unsubRisk();
        if (statusPollRef.current) {
          clearInterval(statusPollRef.current);
          statusPollRef.current = null;
        }
      };
    }, []),
  );

  useEffect(() => {
    panicSwitchOnRef.current = panicSwitchOn;
  }, [panicSwitchOn]);

  useEffect(() => {
    const interval = setInterval(() => {
      void refreshSubCycleStatus(lastEventId);
    }, STATUS_REFRESH_MS);

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void reconcilePanicSubEventTracking().then(() => refreshSubCycleStatus(lastEventId));
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [lastEventId, refreshSubCycleStatus]);

  useEffect(() => {
    const restoreActiveSwitch = async () => {
      try {
        const [active, eventId] = await Promise.all([
          AsyncStorage.getItem(PANIC_ACTIVE_KEY),
          AsyncStorage.getItem(PANIC_ACTIVE_EVENT_ID_KEY),
        ]);

        if (active !== '1' || !eventId) return;

        setPanicSwitchOn(true);
        setLastEventId(eventId);
        setSubCycleStatus('Alerta ativo restaurado. Retomando rastreio GPS.');

        const event = await panicEvents.get(eventId).catch(() => null);
        if (event?.status === 'CLOSED') {
          setPanicSwitchOn(false);
          setEventStatus('CLOSED');
          await stopPanicSubEventTracking();
          await Promise.all([
            AsyncStorage.removeItem(PANIC_ACTIVE_KEY),
            AsyncStorage.removeItem(PANIC_ACTIVE_EVENT_ID_KEY),
          ]);
          setSubCycleStatus('Evento ja encerrado no servidor. Interruptor desativado.');
          return;
        }

        const location = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.High }).catch(() => null);
        const coords = location
          ? { latitude: location.coords.latitude, longitude: location.coords.longitude }
          : { latitude: event?.latitude ?? 0, longitude: event?.longitude ?? 0 };

        await startPanicSubEventTracking(eventId, coords);
        await drainPanicSubEventQueue(eventId);
        await refreshSubCycleStatus(eventId);
      } catch {
        setSubCycleStatus('Falha ao restaurar estado ativo do interruptor.');
      }
    };

    restoreActiveSwitch();
  }, [refreshSubCycleStatus]);

  // Atualiza status dos contatos e do evento a cada 5s (reflete leitura/encerramento feitos na web)
  useEffect(() => {
    if (phase !== 'status' || !lastEventId) return;
    const poll = async () => {
      try {
        const [status, event] = await Promise.all([
          panicEvents.getNotificationStatus(lastEventId),
          panicEvents.get(lastEventId),
        ]);
        setStatusList(status);
        if (event) setLastEvent(event);
        setEventStatus(event?.status === 'CLOSED' ? 'CLOSED' : 'OPEN');
        if (event?.status === 'CLOSED' && statusPollRef.current) {
          clearInterval(statusPollRef.current);
          statusPollRef.current = null;
        }
      } catch {
        // ignora erro de rede no polling
      }
    };
    poll();
    statusPollRef.current = setInterval(poll, 5000);
    return () => {
      if (statusPollRef.current) {
        clearInterval(statusPollRef.current);
        statusPollRef.current = null;
      }
    };
  }, [phase, lastEventId]);

  const cancelConfirm = useCallback(() => {
    submittingRef.current = false;
    if (countdownRef.current) clearInterval(countdownRef.current);
    countdownRef.current = null;
    setPhase('idle');
    setCountdown(COUNTDOWN_SECONDS);
    if (!panicSwitchOnRef.current) {
      setSubCycleStatus('Ativacao cancelada.');
    }
  }, []);

  const startCountdown = useCallback(() => {
    if (submittingRef.current) return;
    if (recordingRef.current) {
      recordingRef.current.stopAndUnloadAsync().catch(() => {});
      recordingRef.current = null;
    }
    if (recordRef.current) {
      clearInterval(recordRef.current);
      recordRef.current = null;
    }
    submittingRef.current = true;
    setPhase('confirm');
    setCountdown(COUNTDOWN_SECONDS);
    let left = COUNTDOWN_SECONDS;
    countdownRef.current = setInterval(() => {
      left -= 1;
      setCountdown(left);
      if (left <= 0 && countdownRef.current) {
        clearInterval(countdownRef.current);
        countdownRef.current = null;
        triggerPanic();
      }
    }, 1000);
  }, []);

  const deactivatePanic = useCallback(async () => {
    if (lastEventId) {
      try {
        await drainPanicSubEventQueue(lastEventId);
        await panicEvents.close(lastEventId);
        setEventStatus('CLOSED');
      } catch (err) {
        const msg = err instanceof Error ? err.message : String(err);
        if (/rede|conexao|conexão|fetch|network|failed|timeout|internet|offline/i.test(msg)) {
          setSubCycleStatus('Sem conexao. Alerta permanece ativo ate conseguir encerrar.');
        }
        Alert.alert('Erro', msg || 'Nao foi possivel encerrar o evento ativo.');
        return;
      }
    }
    await stopPanicSubEventTracking();
    setPanicSwitchOn(false);
    setSubCycleStatus('Alerta encerrado.');
    await Promise.all([
      AsyncStorage.removeItem(PANIC_ACTIVE_KEY),
      AsyncStorage.removeItem(PANIC_ACTIVE_EVENT_ID_KEY),
    ]);
  }, [lastEventId]);

  const handleMainButtonPress = useCallback(() => {
    if (panicSwitchOn) {
      deactivatePanic();
    } else {
      startCountdown();
    }
  }, [panicSwitchOn, deactivatePanic, startCountdown]);

  function askAudioConsent() {
    const answer = (granted: boolean) => {
      auth
        .setAudioConsent(granted)
        .then((u) => {
          audioConsentRef.current = hasAudioConsent(u);
        })
        .catch(() => {
          audioConsentAskedRef.current = false;
        });
    };
    Alert.alert(
      'Gravar áudio no alerta?',
      `Ao acionar o alerta, o app pode gravar ${recordSecondsRef.current} segundos de áudio do ambiente. O áudio só é ouvido pela central e pelos seus contatos de confiança e é apagado no prazo de retenção. O alerta funciona com ou sem áudio, e você pode mudar isso no Perfil.`,
      [
        { text: 'Agora não', style: 'cancel', onPress: () => answer(false) },
        { text: 'Permitir', onPress: () => answer(true) },
      ],
    );
  }

  async function triggerPanic() {
    let createdEventId: string | null = null;
    const withAudio = audioConsentRef.current;
    setPhase(withAudio ? 'recording' : 'sending');
    setRecordSecondsLeft(recordSecondsRef.current);

    try {
      const locOk = await requestLocationPermission();
      if (!locOk) {
        submittingRef.current = false;
        Alert.alert(
          'Permissão necessária',
          'Precisamos da localização para enviar em caso de emergência.',
          [
            { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
            { text: 'Cancelar', style: 'cancel', onPress: () => setPhase('idle') },
          ]
        );
        return;
      }

      const micOk = withAudio ? await requestMicrophonePermission() : true;
      if (!micOk) {
        submittingRef.current = false;
        Alert.alert(
          'Permissão necessária',
          'Precisamos do microfone para gravar áudio.',
          [
            { text: 'Abrir configurações', onPress: () => Linking.openSettings() },
            { text: 'Cancelar', style: 'cancel', onPress: () => setPhase('idle') },
          ]
        );
        return;
      }

      const location = await Location.getCurrentPositionAsync({
        accuracy: Location.Accuracy.High,
      });
      const { latitude, longitude } = location.coords;
      const accuracy = location.coords.accuracy ?? 0;
      const capturedAt = new Date().toISOString();

      if (withAudio) {
        await Audio.setAudioModeAsync({
          allowsRecordingIOS: true,
          playsInSilentModeIOS: true,
          staysActiveInBackground: true,
          shouldDuckAndroid: true,
          playThroughEarpieceAndroid: false,
        });

        const { recording } = await Audio.Recording.createAsync(
          Audio.RecordingOptionsPresets.HIGH_QUALITY
        );
        recordingRef.current = recording;

        let secLeft = recordSecondsRef.current;
        setRecordSecondsLeft(secLeft);
        recordRef.current = setInterval(() => {
          secLeft -= 1;
          setRecordSecondsLeft(secLeft);
          if (secLeft <= 0 && recordRef.current) {
            clearInterval(recordRef.current);
            recordRef.current = null;
          }
        }, 1000);
      }

      setPhase('sending');
      const event = await sendPanicEvent({
        latitude,
        longitude,
        accuracyM: accuracy,
        capturedAt,
        eventType:
          titularService === 'HEALTH'
            ? 'HEALTH'
            : titularService === 'BOTH' && healthModeEnabled
              ? 'HEALTH'
              : 'PANIC',
        triggerMode:
          titularService === 'HEALTH' || (titularService === 'BOTH' && healthModeEnabled)
            ? 'HEALTH'
            : disguiseMode
              ? 'CAMOUFLAGE'
              : 'DEFAULT',
        healthRiskProfile:
          titularService === 'HEALTH' || (titularService === 'BOTH' && healthModeEnabled)
            ? healthRiskProfile
            : undefined,
        audioDurationS: withAudio ? recordSecondsRef.current : undefined,
      });
      createdEventId = event.id;
      setLastEventId(event.id);
      setPanicSwitchOn(true);
      await startPanicSubEventTracking(event.id, { latitude, longitude });
      setSubCycleStatus('Evento principal enviado. Rastreio GPS ativo em segundo plano.');
      AsyncStorage.setItem('@panico_last_event_id', event.id).catch(() => {});
      await Promise.all([
        AsyncStorage.setItem(PANIC_ACTIVE_KEY, '1'),
        AsyncStorage.setItem(PANIC_ACTIVE_EVENT_ID_KEY, event.id),
      ]).catch(() => {});
      setEventStatus('OPEN');
      setStatusLoading(true);
      setPhase('status');
      try {
        const [status, ev] = await Promise.all([
          panicEvents.getNotificationStatus(event.id),
          panicEvents.get(event.id),
        ]);
        setStatusList(status);
        setEventStatus(ev?.status === 'CLOSED' ? 'CLOSED' : 'OPEN');
      } catch {
        setStatusList([]);
      } finally {
        setStatusLoading(false);
      }

      if (withAudio) await new Promise<void>((r) => setTimeout(r, recordSecondsRef.current * 1000));
      const activeRecording = recordingRef.current;
      if (activeRecording) {
        await activeRecording.stopAndUnloadAsync();
        const uri = activeRecording.getURI();
        recordingRef.current = null;
        if (recordRef.current) {
          clearInterval(recordRef.current);
          recordRef.current = null;
        }
        if (uri) {
          void uploadPanicAudioOrQueue({
            eventId: event.id,
            uri,
            name: uri.split('/').pop() || 'audio.m4a',
            type: 'audio/m4a',
          });
        }
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao enviar evento.';
      if (createdEventId && /segundo plano/i.test(msg)) {
        submittingRef.current = false;
        setLastEventId(createdEventId);
        setPanicSwitchOn(true);
        setEventStatus('OPEN');
        setPhase('status');
        setSubCycleStatus('Alerta enviado. Rastreio em segundo plano negado.');
        Alert.alert(
          'Alerta enviado',
          'O pedido de socorro foi registrado. A localização em segundo plano está negada, então a trilha pode parar se o aplicativo for fechado.',
        );
        return;
      }
      if (recordingRef.current) {
        try { await recordingRef.current.stopAndUnloadAsync(); } catch {}
        recordingRef.current = null;
      }
      if (recordRef.current) {
        clearInterval(recordRef.current);
        recordRef.current = null;
      }
      submittingRef.current = false;
      setPhase('idle');
      setSubCycleStatus('Falha ao ativar alerta. Interruptor desativado.');
      const isNetwork = /rede|conexão|fetch|network|failed|timeout|internet/i.test(msg);
      Alert.alert(
        'Erro',
        isNetwork ? 'Sem conexão. Verifique sua internet e tente novamente.' : msg,
      );
    }
  }

  async function refreshStatus() {
    if (!lastEventId) return;
    setStatusLoading(true);
    try {
      const [status, ev] = await Promise.all([
        panicEvents.getNotificationStatus(lastEventId),
        panicEvents.get(lastEventId),
      ]);
      setStatusList(status);
      if (ev) setLastEvent(ev);
      setEventStatus(ev?.status === 'CLOSED' ? 'CLOSED' : 'OPEN');
    } finally {
      setStatusLoading(false);
    }
  }

  function closeStatus() {
    submittingRef.current = false;
    setPhase('idle');
    if (!panicSwitchOn) {
      setLastEventId(null);
      setLastEvent(null);
      setEventStatus(null);
      setStatusList([]);
    }
  }

  const healthUi =
    titularService === 'HEALTH' || (titularService === 'BOTH' && healthModeEnabled);

  useEffect(() => {
    let cancelled = false;
    void fetchCoverageCapabilities().then((coverage) => {
      if (cancelled) return;
      recordSecondsRef.current = audioRecordSeconds(coverage, healthUi);
    });
    return () => {
      cancelled = true;
    };
  }, [healthUi]);

  if (noOwnAlert === null) {
    return (
      <View style={styles.container}>
        <Elemento className="elemento elemento-painel" data-maint-id="pmobi1">
          <span className="maint-tag" style={marca.estilo}>pmobi1</span>
        </Elemento>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (noOwnAlert === true) {
    return (
      <View style={styles.container}>
        <Elemento className="elemento elemento-painel" data-maint-id="pmobi1">
          <span className="maint-tag" style={marca.estilo}>pmobi1</span>
        </Elemento>
        <View style={styles.noOwnAlertCard}>
          <Elemento className="elemento" data-maint-id="qmapo1">
            <span className="maint-tag" style={marca.estilo}>qmapo1</span>
          </Elemento>
          <Ionicons name="shield-checkmark-outline" size={56} color={colors.primary} style={{ marginBottom: spacing.md, opacity: 0.9 }} />
          <Text style={styles.noOwnAlertTitle}>Você é apenas contato de apoio</Text>
          <Text style={styles.noOwnAlertText}>
            A emissão de eventos de pânico ou saúde não está disponível para este perfil. Você receberá alertas das pessoas que te cadastraram como contato.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Elemento className="elemento elemento-painel" data-maint-id="pmobi1">
        <span className="maint-tag" style={marca.estilo}>pmobi1</span>
      </Elemento>
      <Text style={styles.title}>
        {healthUi
          ? 'Emergencia de Saude'
          : disguiseMode
            ? camouflageCopy.screenTitle
            : 'VitaGuard'}
      </Text>
      <Text style={styles.subtitle}>
        {healthUi
          ? `Alerta assistencial ativo para perfil ${HEALTH_RISK_LABEL[healthRiskProfile]}. Em caso de crise, acione imediatamente.`
          : disguiseMode
          ? camouflageCopy.screenSubtitle
          : 'Em caso de emergência, pressione o botão. Você terá 3 segundos para cancelar.'}
      </Text>

      {phase === 'idle' && (
        healthUi ? (
          <View style={styles.fakeCard}>
            <Elemento className="elemento" data-maint-id="qmass1">
              <span className="maint-tag" style={marca.estilo}>qmass1</span>
            </Elemento>
            <Text style={styles.fakeTitle}>Assistencia imediata</Text>
            <Text style={styles.fakeHint}>Perfil de risco: {HEALTH_RISK_LABEL[healthRiskProfile]}</Text>
            <TouchableOpacity
              style={[styles.fakeButton, panicSwitchOn && styles.fakeButtonActive]}
              onPress={handleMainButtonPress}
              activeOpacity={0.85}
              accessibilityLabel={panicSwitchOn ? 'Encerrar emergencia de saude' : 'Acionar emergencia de saude'}
              accessibilityRole="button"
            >
              <Ionicons name={panicSwitchOn ? 'stop-circle' : 'medical'} size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
              <Text style={styles.fakeButtonText}>
                {panicSwitchOn ? 'Encerrar emergencia' : 'Acionar emergencia'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.cycleStatusText}>{subCycleStatus}</Text>
          </View>
        ) : disguiseMode ? (
          <View style={styles.fakeCard}>
            <Elemento className="elemento" data-maint-id="qmcam1">
              <span className="maint-tag" style={marca.estilo}>qmcam1</span>
            </Elemento>
            <Text style={styles.fakeTitle}>{camouflageCopy.cardTitle}</Text>
            <Text style={styles.fakeHint}>{camouflageCopy.cardHint}</Text>
            <View style={styles.fakeRow}>
              {camouflageCopy.foods.map((food) => (
                <View key={food} style={styles.fakeChip}>
                  <Text style={styles.fakeChipText}>{food}</Text>
                </View>
              ))}
            </View>
            <TouchableOpacity
              style={[styles.fakeButton, panicSwitchOn && styles.fakeButtonActive]}
              onPress={handleMainButtonPress}
              activeOpacity={0.85}
              accessibilityLabel={
                panicSwitchOn ? camouflageCopy.actionActiveA11y : camouflageCopy.actionIdleA11y
              }
              accessibilityRole="button"
            >
              <Ionicons
                name={panicSwitchOn ? 'stop-circle' : 'nutrition'}
                size={20}
                color={colors.onPrimary}
                style={{ marginRight: 8 }}
              />
              <Text style={styles.fakeButtonText}>
                {panicSwitchOn ? camouflageCopy.actionActive : camouflageCopy.actionIdle}
              </Text>
            </TouchableOpacity>
            <Text style={styles.cycleStatusText}>{subCycleStatus}</Text>
          </View>
        ) : (
          <View style={styles.panicButtonWrap}>
            <Elemento className="elemento" data-maint-id="qmpan1">
              <span className="maint-tag" style={marca.estilo}>qmpan1</span>
            </Elemento>
            <TouchableOpacity
              style={[styles.panicButton, panicSwitchOn && styles.panicButtonActive]}
              onPress={handleMainButtonPress}
              activeOpacity={0.8}
              accessibilityLabel={panicSwitchOn ? 'Encerrar alerta de pânico' : 'Acionar pânico'}
              accessibilityRole="button"
            >
              <Text style={styles.panicButtonText}>
                {panicSwitchOn ? 'ENCERRAR\nALERTA' : 'PÂNICO'}
              </Text>
            </TouchableOpacity>
            <Text style={styles.cycleStatusText}>{subCycleStatus}</Text>
          </View>
        )
      )}

      {phase === 'confirm' && (
        <View style={styles.confirmBox}>
          <Elemento className="elemento" data-maint-id="qmcnf1">
            <span className="maint-tag" style={marca.estilo}>qmcnf1</span>
          </Elemento>
          <Text style={styles.confirmTitle}>
            {healthUi ? 'Cancelar envio de emergencia?' : disguiseMode ? camouflageCopy.confirmTitle : 'Cancelar?'}
          </Text>
          <Text style={styles.countdown}>{countdown}</Text>
          <TouchableOpacity style={styles.cancelButton} onPress={cancelConfirm}>
            <Text style={styles.cancelButtonText}>
              {healthUi ? 'CANCELAR EMERGENCIA' : disguiseMode ? camouflageCopy.confirmButton : 'CANCELAR'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      {phase === 'recording' && (
        <View style={styles.recordingBox}>
          <Elemento className="elemento" data-maint-id="qmgrv1">
            <span className="maint-tag" style={marca.estilo}>qmgrv1</span>
          </Elemento>
          <Text style={styles.recordingTitle}>
            {healthUi ? 'Gravando relato de saude...' : disguiseMode ? camouflageCopy.recordingTitle : 'Gravando áudio...'}
          </Text>
          <Text style={styles.recordCountdown}>
            {disguiseMode ? camouflageCopy.recordingCountdown(recordSecondsLeft) : `${recordSecondsLeft}s`}
          </Text>
        </View>
      )}

      {phase === 'sending' && (
        <View style={styles.sendingBox}>
          <Elemento className="elemento" data-maint-id="qmenv1">
            <span className="maint-tag" style={marca.estilo}>qmenv1</span>
          </Elemento>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.sendingText}>
            {healthUi ? 'Enviando emergencia de saude...' : disguiseMode ? camouflageCopy.sendingTitle : 'Enviando...'}
          </Text>
        </View>
      )}

      {phase === 'status' && (
        <View style={styles.statusBox}>
          <Elemento className="elemento" data-maint-id="qmsta1">
            <span className="maint-tag" style={marca.estilo}>qmsta1</span>
          </Elemento>
          <Text style={styles.statusTitle}>{disguiseMode ? camouflageCopy.statusTitle : 'Status dos contatos'}</Text>
          <Text style={styles.statusSubtitle}>
            {disguiseMode ? camouflageCopy.statusSubtitle : 'Quem recebeu e quem leu o alerta'}
          </Text>
          {eventStatus === 'CLOSED' && (
            <View style={styles.eventClosedBadge}>
              <Ionicons name="checkmark-done-circle" size={20} color={colors.success} style={{ marginRight: 6 }} />
              <Text style={styles.eventClosedText}>{disguiseMode ? camouflageCopy.eventClosed : 'Evento encerrado'}</Text>
            </View>
          )}
          {lastEvent && (lastEvent.addressStreet || lastEvent.addressNeighborhood || lastEvent.addressCity) ? (
            <Text style={styles.statusAddress}>
              {disguiseMode ? camouflageCopy.addressLine : '📍 '}
              {!disguiseMode
                ? [lastEvent.addressStreet, lastEvent.addressNeighborhood, lastEvent.addressCity].filter(Boolean).join(', ')
                : ''}
            </Text>
          ) : null}
          <Text style={styles.statusPollHint}>{camouflageCopy.autoRefresh}</Text>
          {statusLoading ? (
            <ActivityIndicator size="small" color={colors.primary} style={{ marginVertical: 16 }} />
          ) : (
            <ScrollView style={styles.statusScroll} showsVerticalScrollIndicator={false}>
              {statusList.length === 0 ? (
                <Text style={styles.statusEmpty}>
                  {disguiseMode ? camouflageCopy.statusEmpty : 'Nenhum contato cadastrado.'}
                </Text>
              ) : (
                statusList.map((s, idx) => (
                  <View key={s.contactId} style={styles.statusCard}>
                    <Text style={styles.statusCardName}>
                      {disguiseMode ? camouflageCopy.statusItem(idx + 1) : s.contactName}
                    </Text>
                    <Text style={[styles.statusRow, !disguiseMode && deliveryOf(s) === 'FAILED' && styles.statusFailed]}>
                      {disguiseMode
                        ? deliveryOf(s) === 'DELIVERED'
                          ? camouflageCopy.statusReceived
                          : camouflageCopy.statusPending
                        : deliveryLine(s, s.contactName)}
                    </Text>
                    <Text style={styles.statusRow}>
                      {s.readAt
                        ? disguiseMode
                          ? `✓ Atualizado às ${new Date(s.readAt).toLocaleTimeString('pt-BR')}`
                          : `✓ Leu o alerta às ${new Date(s.readAt).toLocaleTimeString('pt-BR')}`
                        : disguiseMode
                          ? 'Em calculo'
                          : 'Aguardando leitura'}
                    </Text>
                  </View>
                ))
              )}
            </ScrollView>
          )}
          {nobodyReached(statusList) ? (
            <TouchableOpacity
              style={styles.callEmergency}
              onPress={() => Linking.openURL(`tel:${emergencyNumber(lastEvent?.eventType ?? (healthUi ? 'HEALTH' : 'PANIC'))}`)}
            >
              <Ionicons name="call" size={20} color={colors.onPrimary} style={{ marginRight: 8 }} />
              <Text style={styles.callEmergencyText}>
                {disguiseMode
                  ? 'Falar com o atendimento'
                  : `Ninguem foi avisado. LIGAR ${emergencyNumber(lastEvent?.eventType ?? (healthUi ? 'HEALTH' : 'PANIC'))} AGORA`}
              </Text>
            </TouchableOpacity>
          ) : null}
          <TouchableOpacity style={styles.statusRefresh} onPress={refreshStatus} disabled={statusLoading}>
            <Ionicons name="refresh" size={20} color={colors.link} style={{ marginRight: 6 }} />
            <Text style={styles.statusRefreshText}>
              {disguiseMode ? camouflageCopy.statusRefresh : 'Atualizar'}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity style={styles.statusDone} onPress={closeStatus}>
            <Ionicons name="checkmark-done" size={22} color={colors.onPrimary} style={{ marginRight: 8 }} />
            <Text style={styles.statusDoneText}>{disguiseMode ? camouflageCopy.statusDone : 'Concluído'}</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
  title: {
    ...typography.titleSmall,
    color: colors.primary,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  subtitle: {
    ...typography.bodySmall,
    color: colors.gray,
    textAlign: 'center',
    marginBottom: 48,
    paddingHorizontal: spacing.md,
  },
  panicButtonWrap: {
    alignItems: 'center',
  },
  panicButton: {
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: colors.panic,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: colors.panic,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 8,
  },
  panicButtonActive: {
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    borderWidth: 4,
    borderColor: colors.panic,
  },
  panicButtonText: {
    color: colors.onPrimary,
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: 2,
    textAlign: 'center',
  },
  cycleStatusText: {
    ...typography.caption,
    color: colors.gray,
    marginTop: spacing.md,
    textAlign: 'center',
    maxWidth: 340,
  },
  fakeCard: {
    width: '100%',
    maxWidth: 340,
    ...cardStyle,
    padding: spacing.lg,
  },
  fakeTitle: { ...typography.section, color: colors.text, marginBottom: spacing.xs },
  fakeHint: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.md },
  fakeRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: spacing.lg },
  fakeChip: {
    paddingVertical: 8,
    paddingHorizontal: 10,
    borderRadius: 999,
    backgroundColor: 'rgba(0,91,187,0.10)',
    borderWidth: 1,
    borderColor: colors.border,
  },
  fakeChipText: { ...typography.bodySmall, color: colors.text },
  fakeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingVertical: 14,
    paddingHorizontal: 16,
    ...shadows.button,
  },
  fakeButtonActive: {
    backgroundColor: colors.panic,
  },
  fakeButtonText: { ...typography.button, color: colors.onPrimary },
  noOwnAlertCard: {
    width: '100%',
    maxWidth: 360,
    ...cardStyle,
    paddingVertical: spacing.xl,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
  },
  noOwnAlertTitle: {
    ...typography.section,
    color: colors.text,
    marginBottom: spacing.sm,
    textAlign: 'center',
  },
  noOwnAlertText: {
    ...typography.bodySmall,
    color: colors.gray,
    textAlign: 'center',
    lineHeight: 22,
  },
  confirmBox: { alignItems: 'center' },
  confirmTitle: { ...typography.section, color: colors.text, marginBottom: spacing.md },
  countdown: {
    fontSize: 48,
    fontWeight: '700',
    color: colors.error,
    marginBottom: spacing.lg,
  },
  cancelButton: {
    paddingVertical: 14,
    paddingHorizontal: 32,
    backgroundColor: colors.border,
    borderRadius: radius.sm,
  },
  cancelButtonText: { ...typography.button, color: colors.text },
  recordingBox: { alignItems: 'center' },
  recordingTitle: { ...typography.section, color: colors.text, marginBottom: spacing.sm },
  recordCountdown: { fontSize: 36, fontWeight: '700', color: colors.primary },
  sendingBox: { alignItems: 'center' },
  sendingText: { marginTop: spacing.md, ...typography.body, color: colors.gray },
  statusBox: {
    width: '100%',
    maxWidth: 340,
    ...cardStyle,
    padding: spacing.lg,
  },
  statusTitle: { ...typography.section, color: colors.text, marginBottom: spacing.xs },
  statusSubtitle: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.xs },
  eventClosedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(46,125,50,0.12)',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.sm,
    marginBottom: spacing.sm,
  },
  eventClosedText: { ...typography.bodySmall, fontWeight: '600', color: colors.success },
  statusAddress: { ...typography.bodySmall, color: colors.text, marginBottom: spacing.sm },
  statusPollHint: { ...typography.caption, color: colors.gray, marginBottom: spacing.md, fontStyle: 'italic' },
  statusScroll: { maxHeight: 220, marginBottom: spacing.md },
  statusEmpty: { ...typography.bodySmall, color: colors.gray, textAlign: 'center', paddingVertical: spacing.md },
  statusCard: {
    backgroundColor: colors.cardBg,
    borderRadius: radius.sm,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  statusCardName: { ...typography.body, fontWeight: '600', color: colors.text, marginBottom: 6 },
  statusRow: { ...typography.bodySmall, color: colors.gray, marginBottom: 2 },
  statusFailed: { color: colors.error, fontWeight: '700' },
  callEmergency: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.error,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  callEmergencyText: { ...typography.button, color: colors.onPrimary },
  statusRefresh: {
    flexDirection: 'row',
    padding: spacing.sm,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  statusRefreshText: { ...typography.bodySmall, color: colors.link },
  statusDone: {
    flexDirection: 'row',
    backgroundColor: colors.primary,
    padding: 14,
    borderRadius: radius.sm,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadows.button,
  },
  statusDoneText: { ...typography.button, color: colors.onPrimary },
});
