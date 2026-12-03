import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { caregivers, type CaregiverProfile } from '@/lib/api';
import { formatCaregiverScheduleSummary } from '@/lib/caregiver-schedule-display';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';
import { AjudaIcone } from '@/components/AjudaIcone';

export default function CaregiverHomeScreen() {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [profile, setProfile] = useState<CaregiverProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');
  const [hires, setHires] = useState<
    { id: string; status: string; dayOfWeek: number; startMinutes: number; endMinutes: number; titular: { name: string } }[]
  >([]);

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');

    Promise.all([caregivers.me(), caregivers.listHires().catch(() => [])])
      .then(([nextProfile, nextHires]) => {
        setProfile(nextProfile);
        setHires(nextHires);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Falha ao carregar perfil de cuidador');
      })
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, []),
  );

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && !profile) {
    return (
      <View style={[styles.centered, styles.errorBox]}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => load(false)}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const healthUsers = profile?.healthUsers ?? [];
  const activeHealthUsers = healthUsers.filter((user) => user.active);
  const scheduleSummary = formatCaregiverScheduleSummary(profile?.schedules ?? []);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Elemento className="elemento elemento-painel" data-maint-id="pcuho1">
        <span className="maint-tag" style={marca.estilo}>pcuho1</span>
      </Elemento>
      <View style={styles.heroCard}>
        <Elemento className="elemento" data-maint-id="qcher1">
          <span className="maint-tag" style={marca.estilo}>qcher1</span>
        </Elemento>
        <Text style={styles.heroTitle}>Olá, {profile?.name?.split(' ')[0] ?? 'cuidador(a)'}</Text>
        <AjudaIcone id="cuidador-em-nome" capability="health" respeitarCamuflagem={false} />
        <Text style={styles.heroSubtitle}>
          Acompanhe titulares HEALTH vinculados pela administração e consulte sua escala semanal.
        </Text>
      </View>

      <TouchableOpacity style={styles.card} onPress={() => router.push('/evento-salas')}>
        <Elemento className="elemento" data-maint-id="qcsal1">
          <span className="maint-tag" style={marca.estilo}>qcsal1</span>
        </Elemento>
        <Text style={styles.cardTitle}>Salas de socorro</Text>
        <Text style={styles.muted}>Eventos abertos dos titulares vinculados, sem sair do aplicativo.</Text>
      </TouchableOpacity>

      <View style={styles.statsRow}>
        <View style={styles.statCard}>
          <Ionicons name="people" size={22} color={colors.primary} />
          <Text style={styles.statValue}>{activeHealthUsers.length}</Text>
          <Text style={styles.statLabel}>Titulares ativos</Text>
        </View>
        <View style={styles.statCard}>
          <Ionicons name="calendar" size={22} color={colors.primary} />
          <Text style={styles.statValue}>{profile?.schedules?.length ?? 0}</Text>
          <Text style={styles.statLabel}>Slots de escala</Text>
        </View>
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmche1">
          <span className="maint-tag" style={marca.estilo}>qmche1</span>
        </Elemento>
        <Text style={styles.cardTitle}>Titulares HEALTH</Text>
        {healthUsers.length === 0 ? (
          <Text style={styles.muted}>Nenhum titular vinculado no momento.</Text>
        ) : (
          healthUsers.slice(0, 3).map((user) => (
            <Text key={user.id} style={styles.listItem}>
              {user.name} {!user.active ? '(inativo)' : ''}
            </Text>
          ))
        )}
        <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/(caregiver)/health-users')}>
          <Text style={styles.linkButtonText}>Ver titulares</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmcac1">
          <span className="maint-tag" style={marca.estilo}>qmcac1</span>
        </Elemento>
        <Text style={styles.cardTitle}>Aceites pendentes</Text>
        {hires.filter((hire) => hire.status === 'PENDING').length === 0 ? (
          <Text style={styles.muted}>Nenhum pedido de horário aguardando aceite.</Text>
        ) : (
          hires
            .filter((hire) => hire.status === 'PENDING')
            .map((hire) => (
              <View key={hire.id} style={styles.hireRow}>
                <Text style={styles.listItem}>
                  {hire.titular.name} · dia {hire.dayOfWeek} · {formatHire(hire.startMinutes)}–{formatHire(hire.endMinutes)}
                </Text>
                <View style={styles.hireActions}>
                  <TouchableOpacity
                    onPress={() =>
                      void caregivers.acceptHire(hire.id).then(() => load(true)).catch(() => undefined)
                    }
                  >
                    <Text style={styles.linkButtonText}>Aceitar</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() =>
                      void caregivers.rejectHire(hire.id).then(() => load(true)).catch(() => undefined)
                    }
                  >
                    <Text style={styles.rejectText}>Recusar</Text>
                  </TouchableOpacity>
                </View>
              </View>
            ))
        )}
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmces1">
          <span className="maint-tag" style={marca.estilo}>qmces1</span>
        </Elemento>
        <Text style={styles.cardTitle}>Escala resumida</Text>
        <Text style={styles.scheduleSummary}>{scheduleSummary}</Text>
        <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/(caregiver)/schedule')}>
          <Text style={styles.linkButtonText}>Ver escala completa</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <Elemento className="elemento" data-maint-id="qmcal1">
          <span className="maint-tag" style={marca.estilo}>qmcal1</span>
        </Elemento>
        <Text style={styles.cardTitle}>Alertas de saúde</Text>
        <Text style={styles.muted}>
          Receba e acompanhe eventos HEALTH dos titulares sob sua responsabilidade.
        </Text>
        <TouchableOpacity style={styles.linkButton} onPress={() => router.push('/(caregiver)/alerts')}>
          <Text style={styles.linkButtonText}>Abrir alertas</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

function formatHire(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.md },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  errorBox: { padding: spacing.lg },
  error: { ...typography.body, color: colors.error, textAlign: 'center', marginBottom: spacing.md },
  retryButton: {
    backgroundColor: colors.primary,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    borderRadius: radius.sm,
  },
  retryButtonText: { ...typography.button, color: colors.onPrimary },
  heroCard: {
    ...cardStyle,
    backgroundColor: 'rgba(0, 91, 187, 0.08)',
    borderColor: 'rgba(0, 91, 187, 0.18)',
  },
  heroTitle: { ...typography.titleSmall, color: colors.primary, marginBottom: spacing.xs },
  heroSubtitle: { ...typography.bodySmall, color: colors.gray },
  statsRow: { flexDirection: 'row', gap: spacing.md },
  statCard: {
    ...cardStyle,
    flex: 1,
    alignItems: 'center',
    gap: spacing.xs,
  },
  statValue: { ...typography.titleSmall, color: colors.text },
  statLabel: { ...typography.caption, color: colors.gray, textAlign: 'center' },
  card: { ...cardStyle, gap: spacing.sm },
  cardTitle: { ...typography.body, fontWeight: '700', color: colors.text },
  muted: { ...typography.bodySmall, color: colors.gray },
  listItem: { ...typography.bodySmall, color: colors.text },
  scheduleSummary: { ...typography.bodySmall, color: colors.text, lineHeight: 20 },
  linkButton: { alignSelf: 'flex-start', marginTop: spacing.xs },
  linkButtonText: { ...typography.bodySmall, color: colors.link, fontWeight: '600' },
  hireRow: { gap: spacing.xs },
  hireActions: { flexDirection: 'row', gap: spacing.md },
  rejectText: { ...typography.bodySmall, color: colors.error, fontWeight: '600' },
});
