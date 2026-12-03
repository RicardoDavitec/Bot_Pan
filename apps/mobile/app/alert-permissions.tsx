import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { currentOemProfile } from '@/lib/oem-protection';
import {
  configureAlertPermission,
  loadAlertPermissionRows,
  permissionStatusColor,
  permissionStatusLabel,
  type AlertPermissionRow,
} from '@/lib/alert-permissions';
import { cardStyle, colors, primaryButtonStyle, radius, spacing, typography } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function AlertPermissionsScreen() {
  const marca = useMarcaManutencao();
  const [rows, setRows] = useState<AlertPermissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const next = await loadAlertPermissionRows();
      setRows(next);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      void refresh(true);
    }, [refresh]),
  );

  async function handleConfigure(row: AlertPermissionRow) {
    setActionId(row.id);
    try {
      await configureAlertPermission(row.id);
    } finally {
      setTimeout(() => {
        void refresh(true);
        setActionId(null);
      }, 800);
    }
  }

  if (loading && rows.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void refresh(true);
          }}
          colors={[colors.primary]}
        />
      }
    >
      <Elemento className="elemento elemento-painel" data-maint-id="pperm1">
        <span className="maint-tag" style={marca.estilo}>pperm1</span>
      </Elemento>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmalp1">
          <span className="maint-tag" style={marca.estilo}>qmalp1</span>
        </Elemento>
        <Text style={styles.intro}>
          Contatos de emergencia precisam destas permissoes para receber e exibir alertas com o app
          fechado ou minimizado. Apos alterar uma permissao no sistema, volte aqui e puxe para
          atualizar.
        </Text>
        {Platform.OS === 'android' ? (
          <Text style={styles.introHighlight}>
            Prioridade: Notificacoes push → Notificacoes em tela cheia (FSI) → Overlay (opcional).
          </Text>
        ) : null}
      </View>

      {Platform.OS === 'android' ? (
        <TouchableOpacity style={styles.card} onPress={() => router.push('/device-protection')}>
          <View style={styles.rowHeader}>
            <Elemento className="elemento" data-maint-id="qmal2">
              <span className="maint-tag" style={marca.estilo}>qmal2</span>
            </Elemento>
            <Text style={styles.title}>Protecao do aparelho ({currentOemProfile().label})</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.primary} />
          </View>
          <Text style={styles.hint}>
            Passo a passo para o alarme tocar com o app fechado: inicio automatico, bateria sem
            restricoes e teste de protecao.
          </Text>
        </TouchableOpacity>
      ) : null}

      {rows.map((row) => (
        <View key={row.id} style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmal3">
            <span className="maint-tag" style={marca.estilo}>qmal3</span>
          </Elemento>
          <View style={styles.rowHeader}>
            <Text style={styles.title}>{row.title}</Text>
            <View
              style={[
                styles.badge,
                { borderColor: permissionStatusColor(row.status) },
              ]}
            >
              <Text style={[styles.badgeText, { color: permissionStatusColor(row.status) }]}>
                {permissionStatusLabel(row.status)}
              </Text>
            </View>
          </View>
          <Text style={styles.hint}>{row.hint}</Text>
          <TouchableOpacity
            style={[styles.actionButton, actionId === row.id && styles.actionDisabled]}
            onPress={() => void handleConfigure(row)}
            disabled={actionId === row.id}
          >
            <Ionicons name="settings-outline" size={18} color={colors.onPrimary} />
            <Text style={styles.actionText}>
              {actionId === row.id ? 'Abrindo...' : row.configureLabel}
            </Text>
          </TouchableOpacity>
        </View>
      ))}

      <TouchableOpacity
        style={[styles.refreshAllButton, refreshing && styles.actionDisabled]}
        onPress={() => {
          setRefreshing(true);
          void refresh(true);
        }}
        disabled={refreshing}
      >
        <Text style={styles.refreshAllText}>{refreshing ? 'Atualizando...' : 'Atualizar status'}</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: { ...cardStyle, padding: spacing.lg, marginBottom: spacing.lg },
  intro: { ...typography.bodySmall, color: colors.text, lineHeight: 22 },
  introHighlight: {
    ...typography.bodySmall,
    color: colors.primary,
    fontWeight: '600',
    marginTop: spacing.md,
    lineHeight: 22,
  },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: { ...typography.body, color: colors.text, fontWeight: '700', flex: 1 },
  badge: {
    borderWidth: 1,
    borderRadius: radius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: { ...typography.caption, fontWeight: '700' },
  hint: { ...typography.bodySmall, color: colors.gray, lineHeight: 20, marginBottom: spacing.md },
  actionButton: {
    ...primaryButtonStyle,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionDisabled: { opacity: 0.6 },
  actionText: { ...typography.button, color: colors.onPrimary },
  refreshAllButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  refreshAllText: { ...typography.body, color: colors.primary, fontWeight: '600' },
});
