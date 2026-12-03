import { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { stations, type StationProfile } from '@/lib/api';
import {
  getTrackingState,
  isStationTrackingRunning,
  reconcileStationTracking,
  sendImmediateStationPosition,
  startStationTracking,
  stopStationTracking,
} from '@/lib/station-tracking/task';
import { restoreTrackerBubble, syncTrackerBubble } from '@/lib/station-tracker-bubble';
import type { StationTrackingState } from '@/lib/station-tracking/state';
import { colors } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

const UI_REFRESH_MS = 5_000;

export default function StationTrackerScreen() {
  const marca = useMarcaManutencao();
  const [station, setStation] = useState<StationProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const [trackingState, setTrackingState] = useState<StationTrackingState>({ active: false });
  const [toggleLoading, setToggleLoading] = useState(false);

  const refreshTrackingUi = useCallback(async () => {
    const [state, running] = await Promise.all([getTrackingState(), isStationTrackingRunning()]);
    setTrackingState(state);
    setTracking(state.active && running);
    if (state.lastError) {
      setError(state.lastError);
    }
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      setLoading(true);
      setError(null);
      try {
        const profile = await stations.me();
        if (cancelled) return;
        setStation(profile);
        await reconcileStationTracking();
        await refreshTrackingUi();
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Falha ao carregar estacao vinculada');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    void bootstrap();
    return () => {
      cancelled = true;
    };
  }, [refreshTrackingUi]);

  useFocusEffect(
    useCallback(() => {
      void reconcileStationTracking()
        .then(() => refreshTrackingUi())
        .catch(() => refreshTrackingUi());
    }, [refreshTrackingUi]),
  );

  useEffect(() => {
    const interval = setInterval(() => {
      void refreshTrackingUi();
    }, UI_REFRESH_MS);

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void reconcileStationTracking()
          .then(() => refreshTrackingUi())
          .then(async () => {
            const [trackingState, running] = await Promise.all([
              getTrackingState(),
              isStationTrackingRunning(),
            ]);
            if (trackingState.active && running) {
              await restoreTrackerBubble();
              await syncTrackerBubble(true);
            }
          });
      }
    });

    return () => {
      clearInterval(interval);
      subscription.remove();
    };
  }, [refreshTrackingUi]);

  async function handleToggleTracking() {
    if (!station || toggleLoading) return;

    setToggleLoading(true);
    setError(null);

    try {
      if (tracking) {
        await stopStationTracking();
        setTracking(false);
      } else {
        await startStationTracking(station.name);
        try {
          await sendImmediateStationPosition();
        } catch (immediateError) {
          const message =
            immediateError instanceof Error ? immediateError.message : 'Falha no envio inicial';
          setError(message);
        }
        setTracking(true);
      }
      await refreshTrackingUi();
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao alterar rastreio');
      await refreshTrackingUi();
    } finally {
      setToggleLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator color={colors.primary} />
        <Text style={styles.muted}>Carregando estacao...</Text>
      </View>
    );
  }

  if (!station) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error ?? 'Nenhuma estacao movel vinculada a este usuario.'}</Text>
      </View>
    );
  }

  const lastSentAt = trackingState.lastSentAt;
  const lastCoords = trackingState.lastCoords;

  return (
    <View style={styles.container}>
      <Elemento className="elemento elemento-painel" data-maint-id="pestm1">
        <span className="maint-tag" style={marca.estilo}>pestm1</span>
      </Elemento>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmsti1">
          <span className="maint-tag" style={marca.estilo}>qmsti1</span>
        </Elemento>
        <Text style={styles.title}>{station.name}</Text>
        <Text style={styles.subtitle}>
          Estacao movel — rastreio continuo com servico em primeiro plano (GPS ~30s)
        </Text>
        <Text style={styles.meta}>Contato: {station.contactName ?? '—'}</Text>
        <Text style={styles.meta}>Horarios: {station.scheduleNotes ?? '—'}</Text>
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmsti2">
          <span className="maint-tag" style={marca.estilo}>qmsti2</span>
        </Elemento>
        <Text style={styles.label}>Status do rastreio</Text>
        <Text
          style={
            tracking ? styles.statusOn : trackingState.active ? styles.statusInterrupted : styles.statusOff
          }
        >
          {tracking
            ? 'Ativo — enviando posicao (background OK)'
            : trackingState.active
              ? 'Interrompido — abra o app em primeiro plano para retomar'
              : 'Pausado'}
        </Text>
        {tracking && (
          <Text style={styles.meta}>
            Mantenha a notificacao &quot;VitaGuard — Rastreador&quot; visivel ao usar outro app.
          </Text>
        )}
        {lastSentAt && (
          <Text style={styles.meta}>Ultimo envio: {new Date(lastSentAt).toLocaleTimeString('pt-BR')}</Text>
        )}
        {lastCoords && (
          <Text style={styles.meta}>
            {lastCoords.lat.toFixed(5)}, {lastCoords.lng.toFixed(5)}
            {lastCoords.accuracy != null ? ` (±${Math.round(lastCoords.accuracy)} m)` : ''}
          </Text>
        )}
        {trackingState.lastRejectReason && (
          <Text style={styles.warn}>
            GPS descartado: {trackingState.lastRejectReason}
            {trackingState.lastRejectAt
              ? ` (${new Date(trackingState.lastRejectAt).toLocaleTimeString('pt-BR')})`
              : ''}
          </Text>
        )}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      <Text
        style={[styles.action, toggleLoading && styles.actionDisabled]}
        onPress={() => void handleToggleTracking()}
        accessibilityRole="button"
      >
        {toggleLoading ? 'Aguarde...' : tracking ? 'Pausar rastreio' : 'Iniciar rastreio'}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
    padding: 16,
    gap: 16,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    padding: 24,
  },
  card: {
    backgroundColor: colors.cardBg,
    borderRadius: 12,
    padding: 16,
    gap: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.text,
  },
  subtitle: {
    color: colors.gray,
  },
  label: {
    fontWeight: '600',
    color: colors.text,
  },
  meta: {
    color: colors.gray,
    fontSize: 14,
  },
  statusOn: {
    color: '#15803d',
    fontWeight: '700',
  },
  statusOff: {
    color: colors.gray,
    fontWeight: '600',
  },
  statusInterrupted: {
    color: '#b45309',
    fontWeight: '700',
  },
  action: {
    textAlign: 'center',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontWeight: '700',
    paddingVertical: 14,
    borderRadius: 10,
    overflow: 'hidden',
  },
  actionDisabled: {
    opacity: 0.6,
  },
  muted: {
    color: colors.gray,
  },
  error: {
    color: '#b91c1c',
  },
  warn: {
    color: '#b45309',
    fontSize: 13,
  },
});
