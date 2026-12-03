import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { auth, setToken } from '@/lib/api';
import { checkOverlayPermission } from '@/lib/permissions';
import { clearDeviceSigninToken } from '@/lib/device-signin';
import {
  hideTrackerBubble,
  isTrackerBubbleSupported,
  showTrackerBubble,
  syncTrackerBubble,
} from '@/lib/station-tracker-bubble';
import {
  configureTrackerPermission,
  loadTrackerPermissionRows,
  trackerPermissionStatusColor,
  trackerPermissionStatusLabel,
  type TrackerPermissionRow,
} from '@/lib/station-tracker-permissions';
import {
  getFloatingBubbleEnabled,
  setFloatingBubbleEnabled,
} from '@/lib/station-tracker-settings';
import {
  getTrackingState,
  isStationTrackingRunning,
  stopStationTracking,
} from '@/lib/station-tracking/task';
import { clearStorage } from '@/lib/storage';
import { cardStyle, colors, primaryButtonStyle, radius, spacing, typography } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

export default function StationTrackerSettingsScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [rows, setRows] = useState<TrackerPermissionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionId, setActionId] = useState<string | null>(null);
  const [floatingEnabled, setFloatingEnabled] = useState(false);
  const [floatingLoading, setFloatingLoading] = useState(false);
  const [logoutLoading, setLogoutLoading] = useState(false);

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setLoading(true);
    try {
      const [nextRows, enabled] = await Promise.all([
        loadTrackerPermissionRows(),
        getFloatingBubbleEnabled(),
      ]);
      setRows(nextRows);
      setFloatingEnabled(enabled);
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

  async function handleConfigure(row: TrackerPermissionRow) {
    setActionId(row.id);
    try {
      await configureTrackerPermission(row.id);
    } finally {
      setTimeout(() => {
        void refresh(true);
        setActionId(null);
      }, 800);
    }
  }

  async function handleFloatingToggle(next: boolean) {
    if (floatingLoading) return;
    setFloatingLoading(true);
    try {
      if (next && Platform.OS === 'android') {
        const overlayOk = await checkOverlayPermission();
        if (!overlayOk) {
          Alert.alert(
            'Permissao de overlay',
            'Para usar a bolha flutuante, conceda "Exibir sobre outros apps". Em Xiaomi ou Samsung, verifique tambem as opcoes do fabricante.',
            [
              { text: 'Cancelar', style: 'cancel' },
              {
                text: 'Abrir configuracoes',
                onPress: () => void configureTrackerPermission('overlay'),
              },
            ],
          );
          return;
        }
      }

      await setFloatingBubbleEnabled(next);
      setFloatingEnabled(next);

      const [state, running] = await Promise.all([getTrackingState(), isStationTrackingRunning()]);
      const trackingActive = state.active && running;

      if (next && trackingActive) {
        await showTrackerBubble();
      } else if (!next) {
        await hideTrackerBubble();
      } else {
        await syncTrackerBubble(trackingActive);
      }
    } finally {
      setFloatingLoading(false);
    }
  }

  function handleLogout() {
    Alert.alert(
      'Sair da conta',
      'O rastreio GPS sera interrompido antes de encerrar a sessao.',
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Sair',
          style: 'destructive',
          onPress: () => void confirmLogout(),
        },
      ],
    );
  }

  async function confirmLogout() {
    if (logoutLoading) return;
    setLogoutLoading(true);
    try {
      await stopStationTracking();
      await hideTrackerBubble();
      await auth.logout().catch(() => {});
      setToken(null);
      await clearStorage().catch(() => {});
      await clearDeviceSigninToken().catch(() => {});
      router.replace('/login');
    } catch (e) {
      Alert.alert('Erro', e instanceof Error ? e.message : 'Falha ao sair da conta');
    } finally {
      setLogoutLoading(false);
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
      <Elemento className="elemento elemento-painel" data-maint-id="pests1">
        <span className="maint-tag" style={marca.estilo}>pests1</span>
      </Elemento>
      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmst1">
          <span className="maint-tag" style={marca.estilo}>qmst1</span>
        </Elemento>
        <Text style={styles.intro}>
          Permissoes necessarias para o rastreador GPS de estacao movel. Apos alterar uma permissao
          no sistema, volte aqui e puxe para atualizar.
        </Text>
        {Platform.OS === 'android' ? (
          <Text style={styles.introHighlight}>
            Bolha flutuante: ative o toggle abaixo e conceda overlay. Em Xiaomi/Samsung, confira
            "Aparecer sobre outros apps" ou "Exibir pop-ups".
          </Text>
        ) : null}
      </View>

      {rows.map((row) => (
        <View key={row.id} style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmst2">
            <span className="maint-tag" style={marca.estilo}>qmst2</span>
          </Elemento>
          <View style={styles.rowHeader}>
            <Text style={styles.title}>{row.title}</Text>
            <View
              style={[styles.badge, { borderColor: trackerPermissionStatusColor(row.status) }]}
            >
              <Text
                style={[styles.badgeText, { color: trackerPermissionStatusColor(row.status) }]}
              >
                {trackerPermissionStatusLabel(row.status)}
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

      {isTrackerBubbleSupported() ? (
        <View style={styles.card}>
          <View style={styles.toggleRow}>
            <View style={styles.toggleText}>
              <Text style={styles.title}>Modo flutuante</Text>
              <Text style={styles.hint}>
                Exibe uma bolha arrastavel sobre outros apps enquanto o rastreio estiver ativo. Toque
                na bolha para abrir o rastreador.
              </Text>
            </View>
            <Switch
              value={floatingEnabled}
              onValueChange={(value) => void handleFloatingToggle(value)}
              disabled={floatingLoading}
              trackColor={{ false: colors.border, true: colors.primary }}
              thumbColor={colors.onPrimary}
            />
          </View>
        </View>
      ) : null}

      <TouchableOpacity
        style={[styles.logoutButton, logoutLoading && styles.actionDisabled]}
        onPress={handleLogout}
        disabled={logoutLoading}
      >
        <Ionicons name="log-out-outline" size={20} color={colors.onPrimary} />
        <Text style={styles.logoutText}>{logoutLoading ? 'Saindo...' : 'Sair da conta'}</Text>
      </TouchableOpacity>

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
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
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
  toggleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  toggleText: { flex: 1 },
  logoutButton: {
    ...primaryButtonStyle,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#b91c1c',
    marginBottom: spacing.lg,
  },
  logoutText: { ...typography.button, color: colors.onPrimary },
  refreshAllButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
    alignItems: 'center',
  },
  refreshAllText: { ...typography.body, color: colors.primary, fontWeight: '600' },
});
