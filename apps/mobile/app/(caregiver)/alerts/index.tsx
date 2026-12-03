import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { panicEvents, type PanicEventReceived } from '@/lib/api';
import {
  formatReceivedEventStatus,
  formatReceivedAlertTitle,
  formatReceivedEventType,
  receivedStatusColor,
} from '@/lib/received-alert';
import { colors, spacing, radius, typography, cardStyle, primaryButtonStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function CaregiverAlertsListScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [list, setList] = useState<PanicEventReceived[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');
    panicEvents
      .received()
      .then(setList)
      .catch((e) => {
        const msg = e?.message ?? String(e);
        const isNetwork = /rede|conexão|fetch|network|failed|timeout|internet/i.test(msg);
        setError(isNetwork ? 'Sem conexão. Verifique sua internet e tente novamente.' : msg);
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }

  useFocusEffect(
    useCallback(() => {
      load(false);
      const interval = setInterval(() => load(true), 15000);
      return () => clearInterval(interval);
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && list.length === 0) {
    return (
      <View style={[styles.centered, { padding: 24 }]}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => { setError(''); load(false); }}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.subtitle}>
        Alertas de saúde dos titulares HEALTH vinculados a você. Toque para ver detalhes e confirmar leitura.
      </Text>
      <Elemento className="elemento elemento-painel" data-maint-id="pcalr1">
        <span className="maint-tag" style={marca.estilo}>pcalr1</span>
      </Elemento>
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
        contentContainerStyle={list.length === 0 ? styles.emptyContainer : styles.listContent}
        ListEmptyComponent={<Text style={styles.emptyText}>Nenhum alerta recebido.</Text>}
        renderItem={({ item }) => {
          const status = formatReceivedEventStatus(item.status);
          const eventType = formatReceivedEventType(item.eventType);
          return (
            <TouchableOpacity
              style={[styles.card, { borderLeftWidth: 4, borderLeftColor: eventType.color }]}
              onPress={() => router.push(`/(caregiver)/alerts/${item.id}`)}
            >
              <Elemento className="elemento" data-maint-id="qmcal2">
                <span className="maint-tag" style={marca.estilo}>qmcal2</span>
              </Elemento>
              <View style={styles.cardHeader}>
                <Ionicons name={eventType.icon} size={20} color={eventType.color} style={{ marginRight: 8 }} />
                <Text style={styles.title}>{formatReceivedAlertTitle(item)}</Text>
              </View>
              <View style={[styles.typeBadge, { backgroundColor: `${eventType.color}1F` }]}>
                <Text style={[styles.typeBadgeText, { color: eventType.color }]}>{eventType.shortLabel}</Text>
              </View>
              <Text style={styles.meta}>{new Date(item.capturedAt).toLocaleString('pt-BR')}</Text>
              <View style={[styles.statusBadge, { backgroundColor: `${receivedStatusColor(status.tone)}1F` }]}>
                <Text style={[styles.statusText, { color: receivedStatusColor(status.tone) }]}>
                  {status.label}
                </Text>
              </View>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  subtitle: {
    ...typography.bodySmall,
    color: colors.gray,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  listContent: { padding: spacing.lg, gap: spacing.md },
  emptyContainer: { flexGrow: 1, justifyContent: 'center', padding: spacing.lg },
  emptyText: { ...typography.body, color: colors.gray, textAlign: 'center' },
  card: { ...cardStyle, gap: spacing.xs },
  cardHeader: { flexDirection: 'row', alignItems: 'center' },
  title: { ...typography.body, fontWeight: '700', color: colors.text, flex: 1 },
  typeBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  typeBadgeText: { ...typography.caption, fontWeight: '700' },
  meta: { ...typography.bodySmall, color: colors.gray },
  statusBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    borderRadius: radius.full,
  },
  statusText: { ...typography.caption, fontWeight: '700' },
  error: { ...typography.body, color: colors.error, textAlign: 'center', marginBottom: spacing.md },
  retryButton: { ...primaryButtonStyle, paddingHorizontal: spacing.lg },
  retryButtonText: { ...typography.button, color: colors.onPrimary },
});
