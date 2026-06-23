import { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, ActivityIndicator, RefreshControl } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { panicEvents, type PanicEventReceived } from '@/lib/api';
import { useAlert } from '@/contexts/AlertContext';
import { isAlertHandled, rememberAlertedEvent } from '@/lib/open-received-alerts';
import {
  formatReceivedEventStatus,
  formatReceivedAlertTitle,
  formatReceivedEventType,
  isOpenReceivedEvent,
  receivedStatusColor,
  toAlertData,
} from '@/lib/received-alert';
import { colors, spacing, radius, typography, cardStyle, primaryButtonStyle } from '@/lib/theme';

export default function ReceivedListScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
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

  const refresh = useCallback(() => load(true), []);

  useFocusEffect(
    useCallback(() => {
      load(false);

      const interval = setInterval(() => {
        load(true);
      }, 15000);

      return () => clearInterval(interval);
    }, [])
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
        Alertas de emergencia de pessoas que te cadastraram como contato de confianca. Toque em um alerta para ver o mapa e marcar como lido.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}
      <FlatList
        data={list}
        keyExtractor={(item) => item.id}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />
        }
        renderItem={({ item }) => {
          const status = formatReceivedEventStatus(item.status);
          const eventType = formatReceivedEventType(item.eventType);
          return (
          <TouchableOpacity
            style={[styles.card, { borderLeftWidth: 4, borderLeftColor: eventType.color }]}
            onPress={async () => {
              if (isOpenReceivedEvent(item.status) && !(await isAlertHandled(item.id))) {
                rememberAlertedEvent(item.id);
                showAlert(toAlertData(item));
                return;
              }
              router.push(`/received/${item.id}`);
            }}
            activeOpacity={0.8}
          >
            <View style={styles.cardHeader}>
              <Ionicons name={eventType.icon} size={20} color={eventType.color} style={{ marginRight: 8 }} />
              <Text style={styles.cardTitle}>{formatReceivedAlertTitle(item)}</Text>
            </View>
            <View style={[styles.typeBadge, { backgroundColor: `${eventType.color}1F` }]}>
              <Text style={[styles.typeBadgeText, { color: eventType.color }]}>{eventType.shortLabel}</Text>
            </View>
            <Text style={styles.cardDetail}>
              {new Date(item.capturedAt).toLocaleString('pt-BR')}
            </Text>
            {(item.addressStreet || item.addressNeighborhood || item.addressCity) ? (
              <Text style={styles.cardDetail}>
                📍 {[item.addressStreet, item.addressNeighborhood, item.addressCity].filter(Boolean).join(', ')}
              </Text>
            ) : null}
            <View style={[styles.badge, { backgroundColor: `${receivedStatusColor(status.tone)}1F` }]}>
              <Text style={[styles.badgeText, { color: receivedStatusColor(status.tone) }]}>
                {status.label}
              </Text>
            </View>
            <View style={styles.linkRow}>
              <Ionicons name="map" size={18} color={colors.link} style={{ marginRight: 6 }} />
              <Text style={styles.link}>Toque para ver mapa e marcar como lido</Text>
            </View>
            {item.audioUrl ? (
              <Text style={styles.cardDetail}>Toque no alerta para ouvir o áudio.</Text>
            ) : null}
          </TouchableOpacity>
        );}}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={48} color={colors.gray} style={{ marginBottom: spacing.md }} />
            <Text style={styles.emptyText}>Nenhum alerta recebido ainda.</Text>
            <Text style={styles.emptyHint}>Quem te adicionar como contato vera voce aqui quando acionar um alerta.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: spacing.lg, backgroundColor: colors.background },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  subtitle: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.md },
  error: { ...typography.bodySmall, color: colors.error, marginBottom: spacing.md },
  retryButton: { ...primaryButtonStyle, marginTop: spacing.md, paddingVertical: 12, paddingHorizontal: 24 },
  retryButtonText: { ...typography.button, color: colors.onPrimary },
  card: {
    ...cardStyle,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: spacing.xs },
  cardTitle: { ...typography.section, color: colors.text, flex: 1 },
  typeBadge: {
    alignSelf: 'flex-start',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
    marginBottom: spacing.xs,
  },
  typeBadgeText: { ...typography.caption, fontWeight: '700' },
  cardDetail: { ...typography.bodySmall, color: colors.gray, marginBottom: 2 },
  badge: { marginTop: 4 },
  badgeText: { ...typography.caption, fontWeight: '600' },
  linkRow: { flexDirection: 'row', alignItems: 'center', marginTop: spacing.sm },
  link: { ...typography.bodySmall, color: colors.link, flex: 1 },
  empty: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: spacing.xl * 2,
    paddingHorizontal: spacing.lg,
  },
  emptyText: { ...typography.body, color: colors.gray, textAlign: 'center', marginBottom: spacing.xs },
  emptyHint: { ...typography.bodySmall, color: colors.gray, textAlign: 'center' },
});
