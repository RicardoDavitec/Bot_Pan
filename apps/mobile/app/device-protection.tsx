import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { protectionComplete, type OemStepState } from '@/lib/oem-profiles';
import {
  currentOemProfile,
  loadOemSteps,
  openOemStep,
  PROTECTION_TEST_DELAY_S,
  scheduleProtectionTest,
  setStepConfirmed,
  type OemStepView,
} from '@/lib/oem-protection';
import { cardStyle, colors, primaryButtonStyle, radius, spacing, typography } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

const STATE_LABEL: Record<OemStepState, string> = {
  OK: 'Feito',
  FALTA: 'Falta',
  NAO_VERIFICAVEL: 'Confirme',
};

const STATE_COLOR: Record<OemStepState, string> = {
  OK: '#2e7d32',
  FALTA: '#c53030',
  NAO_VERIFICAVEL: '#b7791f',
};

/** S2.P8: guia de protecao do aparelho (Xiaomi/Redmi/Poco + generico) para o alarme com app fechado. */
export default function DeviceProtectionScreen() {
  const marca = useMarcaManutencao();
  const profile = useMemo(() => currentOemProfile(), []);
  const [steps, setSteps] = useState<OemStepView[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      setSteps(await loadOemSteps(profile));
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [profile]);

  useFocusEffect(
    useCallback(() => {
      void refresh();
    }, [refresh]),
  );

  async function handleOpen(step: OemStepView) {
    setBusyId(step.id);
    try {
      await openOemStep(step);
    } finally {
      setTimeout(() => {
        setBusyId(null);
        void refresh();
      }, 800);
    }
  }

  async function handleConfirm(step: OemStepView) {
    await setStepConfirmed(step.id, step.state !== 'OK');
    await refresh();
  }

  async function handleTest() {
    try {
      await scheduleProtectionTest();
      Alert.alert(
        'Teste agendado',
        `Em ${PROTECTION_TEST_DELAY_S} segundos o alarme vai tocar. Agora feche o app pelos recentes e bloqueie a tela. Se nao tocar, revise os passos acima.`,
      );
    } catch {
      Alert.alert('Teste indisponivel', 'Permita as notificacoes e tente de novo.');
    }
  }

  if (loading && steps.length === 0) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const complete = protectionComplete(steps.map((s) => s.state));

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={() => {
            setRefreshing(true);
            void refresh();
          }}
          colors={[colors.primary]}
        />
      }
    >
      <Elemento className="elemento elemento-painel" data-maint-id="pprot1">
        <span className="maint-tag" style={marca.estilo}>pprot1</span>
      </Elemento>
      <View style={[styles.card, { borderLeftWidth: 4, borderLeftColor: complete ? STATE_COLOR.OK : STATE_COLOR.FALTA }]}>
        <Elemento className="elemento" data-maint-id="qmpro1">
          <span className="maint-tag" style={marca.estilo}>qmpro1</span>
        </Elemento>
        <Text style={styles.title}>Aparelho: {profile.label}</Text>
        <Text style={styles.hint}>
          {complete
            ? 'Todos os passos feitos. Faca o teste abaixo para confirmar.'
            : 'Protecao incompleta: com o app fechado, o alarme pode nao tocar. Siga os passos abaixo.'}
        </Text>
      </View>

      {steps.map((step, index) => (
        <View key={step.id} style={styles.card}>
          <Elemento className="elemento" data-maint-id="qmstp1">
            <span className="maint-tag" style={marca.estilo}>qmstp1</span>
          </Elemento>
          <View style={styles.rowHeader}>
            <Text style={styles.title}>
              {index + 1}. {step.title}
            </Text>
            <View style={[styles.badge, { borderColor: STATE_COLOR[step.state] }]}>
              <Text style={[styles.badgeText, { color: STATE_COLOR[step.state] }]}>{STATE_LABEL[step.state]}</Text>
            </View>
          </View>
          <Text style={styles.hint}>{step.howTo}</Text>
          <View style={styles.actions}>
            {step.kind !== 'PIN_RECENTS' ? (
              <TouchableOpacity
                style={[styles.actionButton, busyId === step.id && styles.disabled]}
                onPress={() => void handleOpen(step)}
                disabled={busyId === step.id}
              >
                <Ionicons name="settings-outline" size={18} color={colors.onPrimary} />
                <Text style={styles.actionText}>{busyId === step.id ? 'Abrindo...' : 'Abrir configuracao'}</Text>
              </TouchableOpacity>
            ) : null}
            {step.verifiable !== true ? (
              <TouchableOpacity style={styles.secondaryButton} onPress={() => void handleConfirm(step)}>
                <Ionicons
                  name={step.state === 'OK' ? 'checkbox-outline' : 'square-outline'}
                  size={18}
                  color={colors.primary}
                />
                <Text style={styles.secondaryText}>Ja fiz</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.testButton} onPress={() => void handleTest()}>
        <Ionicons name="notifications-outline" size={20} color={colors.primary} />
        <Text style={styles.secondaryText}>Testar protecao</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, paddingBottom: spacing.xl * 2 },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  card: { ...cardStyle, padding: spacing.lg, marginBottom: spacing.lg },
  rowHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.sm,
  },
  title: { ...typography.body, color: colors.text, fontWeight: '700', flex: 1 },
  hint: { ...typography.bodySmall, color: colors.gray, lineHeight: 20, marginBottom: spacing.md },
  badge: { borderWidth: 1, borderRadius: radius.full, paddingHorizontal: spacing.sm, paddingVertical: 2 },
  badgeText: { ...typography.caption, fontWeight: '700' },
  actions: { gap: spacing.sm },
  actionButton: {
    ...primaryButtonStyle,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
  },
  actionText: { ...typography.button, color: colors.onPrimary },
  secondaryButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
  },
  secondaryText: { ...typography.body, color: colors.primary, fontWeight: '600' },
  testButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 2,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.md,
  },
  disabled: { opacity: 0.6 },
});
