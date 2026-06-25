import { useCallback, useEffect, useRef, useState } from 'react';
import { ActivityIndicator, AppState, StyleSheet, Text, View } from 'react-native';
import * as Location from 'expo-location';
import { stations, type StationProfile } from '@/lib/api';
import { colors } from '@/lib/theme';

const SEND_INTERVAL_MS = 30_000;

export default function StationTrackerScreen() {
  const [station, setStation] = useState<StationProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [tracking, setTracking] = useState(false);
  const [lastSentAt, setLastSentAt] = useState<string | null>(null);
  const [lastCoords, setLastCoords] = useState<{ lat: number; lng: number; accuracy?: number | null } | null>(
    null,
  );
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const sendPosition = useCallback(async () => {
    const permission = await Location.requestForegroundPermissionsAsync();
    if (permission.status !== 'granted') {
      setError('Permissao de localizacao negada.');
      setTracking(false);
      return;
    }

    const position = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    await stations.reportPosition({
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracyM: position.coords.accuracy ?? undefined,
      capturedAt: new Date(position.timestamp).toISOString(),
    });

    setLastCoords({
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
    });
    setLastSentAt(new Date().toISOString());
    setError(null);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function bootstrap() {
      setLoading(true);
      setError(null);
      try {
        const profile = await stations.me();
        if (!cancelled) {
          setStation(profile);
        }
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
  }, []);

  useEffect(() => {
    if (!station || !tracking) {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      return;
    }

    void sendPosition().catch((e) => {
      setError(e instanceof Error ? e.message : 'Falha ao enviar posicao');
    });

    timerRef.current = setInterval(() => {
      void sendPosition().catch((e) => {
        setError(e instanceof Error ? e.message : 'Falha ao enviar posicao');
      });
    }, SEND_INTERVAL_MS);

    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void sendPosition().catch(() => {});
      }
    });

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      subscription.remove();
    };
  }, [station, tracking, sendPosition]);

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

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>{station.name}</Text>
        <Text style={styles.subtitle}>Estacao movel — envio automatico de GPS a cada 30s</Text>
        <Text style={styles.meta}>Contato: {station.contactName ?? '—'}</Text>
        <Text style={styles.meta}>Horarios: {station.scheduleNotes ?? '—'}</Text>
      </View>

      <View style={styles.card}>
        <Text style={styles.label}>Status do rastreio</Text>
        <Text style={tracking ? styles.statusOn : styles.statusOff}>
          {tracking ? 'Ativo — enviando posicao' : 'Pausado'}
        </Text>
        {lastSentAt && (
          <Text style={styles.meta}>Ultimo envio: {new Date(lastSentAt).toLocaleTimeString('pt-BR')}</Text>
        )}
        {lastCoords && (
          <Text style={styles.meta}>
            {lastCoords.lat.toFixed(5)}, {lastCoords.lng.toFixed(5)}
            {lastCoords.accuracy != null ? ` (±${Math.round(lastCoords.accuracy)} m)` : ''}
          </Text>
        )}
        {error && <Text style={styles.error}>{error}</Text>}
      </View>

      <Text
        style={styles.action}
        onPress={() => setTracking((prev) => !prev)}
        accessibilityRole="button"
      >
        {tracking ? 'Pausar rastreio' : 'Iniciar rastreio'}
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
  action: {
    textAlign: 'center',
    backgroundColor: colors.primary,
    color: colors.onPrimary,
    fontWeight: '700',
    paddingVertical: 14,
    borderRadius: 10,
    overflow: 'hidden',
  },
  muted: {
    color: colors.gray,
  },
  error: {
    color: '#b91c1c',
  },
});
