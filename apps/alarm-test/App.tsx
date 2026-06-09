import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  Vibration,
  View,
} from 'react-native';
import { Audio } from 'expo-av';
import * as Notifications from 'expo-notifications';
import {
  AndroidAudioContentType,
  AndroidAudioUsage,
  AndroidImportance,
  SchedulableTriggerInputTypes,
} from 'expo-notifications';
import { StatusBar } from 'expo-status-bar';

const CHANNEL_ID = 'alarm-test-v1';
const VIBRATION_PATTERN = [0, 800, 300, 800, 300, 800];

type LogLine = { id: number; text: string };

export default function App() {
  const [alarmVisible, setAlarmVisible] = useState(false);
  const [soundPlaying, setSoundPlaying] = useState(false);
  const [vibrationActive, setVibrationActive] = useState(false);
  const [pulseActive, setPulseActive] = useState(false);
  const [logs, setLogs] = useState<LogLine[]>([]);
  const soundRef = useRef<Audio.Sound | null>(null);
  const pulseIdRef = useRef<string | null>(null);
  const logIdRef = useRef(0);

  const log = useCallback((text: string) => {
    logIdRef.current += 1;
    const line = { id: logIdRef.current, text: `${new Date().toLocaleTimeString('pt-BR')} ${text}` };
    setLogs((prev) => [line, ...prev].slice(0, 30));
    console.log('[AlarmTest]', text);
  }, []);

  useEffect(() => {
    void setupNotifications();
    return () => {
      void stopAlarm();
    };
  }, []);

  async function setupNotifications(): Promise<void> {
    if (Platform.OS !== 'android') return;

    const { status } = await Notifications.requestPermissionsAsync();
    log(`Permissao notificacao: ${status}`);

    await Notifications.setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Alarme teste',
      importance: AndroidImportance.MAX,
      sound: 'emergency_alarm',
      bypassDnd: true,
      enableVibrate: true,
      vibrationPattern: VIBRATION_PATTERN,
      lockscreenVisibility: Notifications.AndroidNotificationVisibility.PUBLIC,
      audioAttributes: {
        usage: AndroidAudioUsage.ALARM,
        contentType: AndroidAudioContentType.SONIFICATION,
        flags: {
          enforceAudibility: true,
          requestHardwareAudioVideoSynchronization: false,
        },
      },
    });
    log('Canal Android criado: alarm-test-v1');
  }

  async function startSound(): Promise<boolean> {
    try {
      await Audio.setAudioModeAsync({
        allowsRecordingIOS: false,
        playsInSilentModeIOS: true,
        staysActiveInBackground: true,
        shouldDuckAndroid: false,
        playThroughEarpieceAndroid: false,
      });
      log('Audio mode configurado');

      if (soundRef.current) {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
        soundRef.current = null;
      }

      const { sound } = await Audio.Sound.createAsync(
        require('./assets/emergency_alarm.wav'),
        { isLooping: true, shouldPlay: true, volume: 1.0 },
      );
      soundRef.current = sound;
      setSoundPlaying(true);
      log('Som iniciado com expo-av (loop)');
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log(`ERRO som: ${message}`);
      setSoundPlaying(false);
      return false;
    }
  }

  async function startVibration(): Promise<void> {
    try {
      Vibration.vibrate(VIBRATION_PATTERN, true);
      setVibrationActive(true);
      log('Vibracao continua iniciada');
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log(`ERRO vibracao: ${message}`);
    }
  }

  async function startNotificationPulse(): Promise<void> {
    if (Platform.OS !== 'android') return;

    try {
      if (pulseIdRef.current) {
        await Notifications.cancelScheduledNotificationAsync(pulseIdRef.current);
      }

      const id = await Notifications.scheduleNotificationAsync({
        content: {
          title: 'ALARME TESTE',
          body: 'Pulso de notificacao a cada 3 segundos',
          sound: 'emergency_alarm',
          priority: Notifications.AndroidNotificationPriority.MAX,
          sticky: true,
          data: { type: 'alarm_test_pulse' },
        },
        trigger: {
          type: SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 3,
          repeats: true,
          channelId: CHANNEL_ID,
        },
      });

      pulseIdRef.current = id;
      setPulseActive(true);
      log(`Pulso de notificacao agendado (id=${id})`);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      log(`ERRO pulso: ${message}`);
    }
  }

  async function stopAlarm(): Promise<void> {
    Vibration.cancel();
    setVibrationActive(false);

    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch {
        // ignore
      }
      soundRef.current = null;
    }
    setSoundPlaying(false);

    if (pulseIdRef.current) {
      await Notifications.cancelScheduledNotificationAsync(pulseIdRef.current).catch(() => undefined);
      pulseIdRef.current = null;
    }
    setPulseActive(false);
    setAlarmVisible(false);
    log('Alarme parado');
  }

  async function startAlarm(): Promise<void> {
    log('--- INICIANDO ALARME DE TESTE ---');
    setAlarmVisible(true);

    await startVibration();
    const soundOk = await startSound();
    await startNotificationPulse();

    if (!soundOk) {
      log('Som expo-av falhou; confira pulso de notificacao');
    }
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <Text style={styles.title}>Alarme Teste</Text>
      <Text style={styles.subtitle}>
        APK isolado para validar som, vibracao e tela de alarme sem login, API ou push.
      </Text>

      <View style={styles.statusBox}>
        <Text style={styles.statusLine}>Som expo-av: {soundPlaying ? 'ATIVO' : 'parado'}</Text>
        <Text style={styles.statusLine}>Vibracao: {vibrationActive ? 'ATIVA' : 'parada'}</Text>
        <Text style={styles.statusLine}>Pulso notificacao: {pulseActive ? 'ATIVO' : 'parado'}</Text>
      </View>

      <Pressable style={styles.startButton} onPress={() => void startAlarm()}>
        <Text style={styles.startButtonText}>DISPARAR ALARME</Text>
      </Pressable>

      <Pressable style={styles.stopButton} onPress={() => void stopAlarm()}>
        <Text style={styles.stopButtonText}>PARAR ALARME</Text>
      </Pressable>

      <ScrollView style={styles.logBox}>
        {logs.map((line) => (
          <Text key={line.id} style={styles.logLine}>
            {line.text}
          </Text>
        ))}
      </ScrollView>

      <Modal visible={alarmVisible} animationType="fade" presentationStyle="fullScreen">
        <SafeAreaView style={styles.alarmScreen}>
          <Text style={styles.alarmIcon}>🚨</Text>
          <Text style={styles.alarmTitle}>ALARME ATIVO</Text>
          <Text style={styles.alarmHint}>
            {soundPlaying ? 'Som tocando em loop' : 'Som indisponivel - veja log'}
          </Text>
          <Text style={styles.alarmHint}>
            {vibrationActive ? 'Vibracao continua' : 'Sem vibracao'}
          </Text>
          <Text style={styles.alarmHint}>
            {pulseActive ? 'Pulso de notificacao a cada 3s' : 'Sem pulso'}
          </Text>

          <Pressable style={styles.alarmStopButton} onPress={() => void stopAlarm()}>
            <Text style={styles.alarmStopText}>PARAR ALARME</Text>
          </Pressable>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: '#111',
    padding: 20,
  },
  title: {
    color: '#FFF',
    fontSize: 28,
    fontWeight: '800',
    marginBottom: 8,
  },
  subtitle: {
    color: '#BBB',
    fontSize: 14,
    lineHeight: 20,
    marginBottom: 20,
  },
  statusBox: {
    backgroundColor: '#222',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    gap: 6,
  },
  statusLine: {
    color: '#FFF',
    fontSize: 15,
  },
  startButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    marginBottom: 12,
  },
  startButtonText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
  stopButton: {
    backgroundColor: '#444',
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: 'center',
    marginBottom: 16,
  },
  stopButtonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  logBox: {
    flex: 1,
    backgroundColor: '#1A1A1A',
    borderRadius: 12,
    padding: 12,
  },
  logLine: {
    color: '#9AE6B4',
    fontSize: 12,
    marginBottom: 6,
    fontFamily: Platform.OS === 'android' ? 'monospace' : 'Courier',
  },
  alarmScreen: {
    flex: 1,
    backgroundColor: '#8B0000',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  alarmIcon: {
    fontSize: 80,
    marginBottom: 16,
  },
  alarmTitle: {
    color: '#FFF',
    fontSize: 32,
    fontWeight: '900',
    marginBottom: 20,
  },
  alarmHint: {
    color: '#FFE4E4',
    fontSize: 16,
    marginBottom: 8,
    textAlign: 'center',
  },
  alarmStopButton: {
    marginTop: 30,
    backgroundColor: '#111',
    borderRadius: 14,
    paddingVertical: 18,
    paddingHorizontal: 28,
  },
  alarmStopText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '800',
  },
});
