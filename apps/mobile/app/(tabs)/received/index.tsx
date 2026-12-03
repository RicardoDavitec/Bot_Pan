import { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  ScrollView,
} from 'react-native';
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
  isPedidoAtivo,
  receivedStatusColor,
  toAlertData,
  ultimosPedidos,
} from '@/lib/received-alert';
import { AppTextInput } from '@/components/AppTextInput';
import { CollapsibleListSection } from '@/components/CollapsibleListSection';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import { colors, spacing, radius, typography, cardStyle, primaryButtonStyle } from '@/lib/theme';
import { AjudaIcone } from '@/components/AjudaIcone';

export default function ReceivedListScreen() {
  const router = useRouter();
  const { showAlert } = useAlert();
  const [list, setList] = useState<PanicEventReceived[]>([]);
  const [history, setHistory] = useState<PanicEventReceived[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [somenteAtivos, setSomenteAtivos] = useState(false);
  const [limiteTexto, setLimiteTexto] = useState('05');
  const marca = useMarcaManutencao();

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');
    Promise.all([panicEvents.received(), panicEvents.list()])
      .then(([received, sent]) => {
        setList(received);
        setHistory(sent as PanicEventReceived[]);
      })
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

  const recebidos = somenteAtivos ? list.filter((item) => isPedidoAtivo(item.status)) : list;
  const enviados = ultimosPedidos(history, limiteTexto);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={refresh} colors={[colors.primary]} />
      }
    >
      <Elemento className="elemento elemento-painel" data-maint-id="pmobr1">
        <span className="maint-tag" style={marca.estilo}>pmobr1</span>
      </Elemento>
      <AjudaIcone id="contato-conduta" />
      <Text style={styles.subtitle}>
        Pedidos de ajuda recebidos e o histórico dos seus envios.
      </Text>
      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Elemento className="elemento" data-maint-id="qped1">
        <span className="maint-tag" style={marca.estilo}>qped1</span>
      <CollapsibleListSection
        title="Pedidos de ajuda p/ você"
        subtitle="De amigos sob sua guarda"
        defaultOpen
      >
        <Elemento className="elemento bool-check" data-maint-id="cativ1">
          <span className="maint-tag" style={marca.estilo}>cativ1</span>
          <TouchableOpacity
            style={styles.checkRow}
            onPress={() => setSomenteAtivos((atual) => !atual)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: somenteAtivos }}
          >
            <Ionicons
              name={somenteAtivos ? 'checkbox' : 'square-outline'}
              size={22}
              color={colors.primary}
              style={{ marginRight: 8 }}
            />
            <Text style={styles.checkLabel}>Exibir apenas pedidos ativos</Text>
          </TouchableOpacity>
        </Elemento>
        {recebidos.length === 0 ? (
          <View style={styles.empty}>
            <Ionicons name="notifications-off-outline" size={40} color={colors.gray} />
            <Text style={styles.emptyText}>
              {somenteAtivos ? 'Nenhum pedido ativo no momento.' : 'Nenhum pedido recebido ainda.'}
            </Text>
          </View>
        ) : (
          recebidos.map((item) => {
            const status = formatReceivedEventStatus(item.status);
            const eventType = formatReceivedEventType(item.eventType);
            return (
              <TouchableOpacity
                key={item.id}
                style={[styles.card, { borderLeftWidth: 4, borderLeftColor: eventType.color }]}
                onPress={async () => {
                  if (isOpenReceivedEvent(item.status) && !(await isAlertHandled(item.id))) {
                    rememberAlertedEvent(item.id);
                    showAlert(toAlertData(item));
                    return;
                  }
                  router.push(`/received/${item.id}`);
                }}
              >
                <Elemento className="elemento" data-maint-id="qmrec1">
                  <span className="maint-tag" style={marca.estilo}>qmrec1</span>
                </Elemento>
                <View style={styles.cardHeader}>
                  <Ionicons name={eventType.icon} size={20} color={eventType.color} style={{ marginRight: 8 }} />
                  <Text style={styles.cardTitle}>{formatReceivedAlertTitle(item)}</Text>
                </View>
                <Text style={styles.cardDetail}>{new Date(item.capturedAt).toLocaleString('pt-BR')}</Text>
                <View style={[styles.badge, { backgroundColor: `${receivedStatusColor(status.tone)}1F` }]}>
                  <Text style={[styles.badgeText, { color: receivedStatusColor(status.tone) }]}>
                    {status.label}
                  </Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </CollapsibleListSection>
      </Elemento>

      <Elemento className="elemento" data-maint-id="qenv1">
        <span className="maint-tag" style={marca.estilo}>qenv1</span>
      <CollapsibleListSection
        title="Seus pedidos de ajuda"
        subtitle="Pedidos de socorro que você enviou"
        defaultOpen={false}
      >
        <Elemento className="elemento" data-maint-id="cult1">
          <span className="maint-tag" style={marca.estilo}>cult1</span>
          <View style={styles.limitRow}>
            <Text style={styles.checkLabel}>Mostrar últimos</Text>
            <AppTextInput
              style={styles.limitInput}
              value={limiteTexto}
              onChangeText={(texto) => setLimiteTexto(texto.replace(/\D/g, '').slice(0, 2))}
              keyboardType="number-pad"
              maxLength={2}
              accessibilityLabel="Quantidade de pedidos enviados"
            />
            <Text style={styles.checkLabel}>pedidos.</Text>
          </View>
        </Elemento>
        {enviados.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyText}>Você ainda não acionou nenhum alerta.</Text>
          </View>
        ) : (
          enviados.map((item) => {
            const hasAddress = item.addressNeighborhood || item.addressCity || item.addressStreet;
            const address = hasAddress
              ? [item.addressStreet, item.addressNeighborhood, item.addressCity].filter(Boolean).join(', ')
              : `${item.latitude.toFixed(5)}, ${item.longitude.toFixed(5)}`;
            return (
              <TouchableOpacity
                key={item.id}
                style={styles.card}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/history/[id]',
                    params: { id: item.id },
                  })
                }
              >
                <Elemento className="elemento" data-maint-id="qmenv2">
                  <span className="maint-tag" style={marca.estilo}>qmenv2</span>
                </Elemento>
                <Text style={styles.cardTitle}>
                  {item.status === 'OPEN' ? 'Chamado aberto' : 'Chamado encerrado'}
                </Text>
                <Text style={styles.cardDetail}>{new Date(item.capturedAt).toLocaleString('pt-BR')}</Text>
                <Text style={styles.cardDetail}>📍 {address}</Text>
              </TouchableOpacity>
            );
          })
        )}
      </CollapsibleListSection>
      </Elemento>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  scrollContent: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  subtitle: { ...typography.bodySmall, color: colors.gray, marginBottom: spacing.md },
  checkRow: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.sm },
  checkLabel: { ...typography.bodySmall, color: colors.text, flexShrink: 1 },
  limitRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  limitInput: {
    width: 56,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingVertical: 6,
    paddingHorizontal: 8,
    color: colors.text,
    textAlign: 'center',
    backgroundColor: colors.background,
  },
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
