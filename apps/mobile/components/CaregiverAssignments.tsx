import { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Alert,
  Linking,
} from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { caregivers } from '@/lib/api';
import { CAREGIVER_WEEK_DAYS } from '@/lib/caregiver-schedule-display';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type Assignment = {
  titular: { id: string; name: string };
  caregiverUserId: string;
  name: string;
  phone: string | null;
  email: string;
  slots: { dayOfWeek: number; startMinutes: number; endMinutes: number }[];
};

type Hire = {
  id: string;
  status: string;
  dayOfWeek: number;
  startMinutes: number;
  endMinutes: number;
  titular: { id: string; name: string };
  caregiver: { id: string; name: string; phone: string | null };
};

function formatMinutes(minutes: number) {
  return `${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}`;
}

function dayLabel(dayOfWeek: number) {
  return CAREGIVER_WEEK_DAYS.find((day) => day.value === dayOfWeek)?.label ?? `Dia ${dayOfWeek}`;
}

export function CaregiverAssignments({ embutido = false, recarga = 0 }: { embutido?: boolean; recarga?: number }) {
  const marca = useMarcaManutencao();
  const router = useRouter();
  const [rows, setRows] = useState<Assignment[]>([]);
  const [pending, setPending] = useState<Hire[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback((background = false) => {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');
    Promise.all([caregivers.listAssignments(), caregivers.listHires().catch(() => [])])
      .then(([assignments, hires]) => {
        setRows(assignments);
        setPending(hires.filter((hire) => hire.status === 'PENDING'));
      })
      .catch((err) => setError(err instanceof Error ? err.message : 'Falha ao carregar cuidadores'))
      .finally(() => {
        setLoading(false);
        setRefreshing(false);
      });
  }, []);

  useFocusEffect(
    useCallback(() => {
      load(false);
    }, [load]),
  );

  useEffect(() => {
    if (recarga > 0) load(true);
  }, [recarga, load]);

  function confirmRemove(row: Assignment) {
    Alert.alert(
      'Remover cuidador',
      `Retirar ${row.name} da escala de ${row.titular.name}? Os horários aceitos desse vínculo saem da escala.`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Remover',
          style: 'destructive',
          onPress: () => {
            void caregivers
              .removeAssignment(row.caregiverUserId, row.titular.id)
              .then(() => load(true))
              .catch((err) => Alert.alert('Remover', err instanceof Error ? err.message : 'Falha ao remover'));
          },
        },
      ],
    );
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  const lista = (
    <>
        <Text style={styles.intro}>
          Cuidadores vinculados e pedidos que ainda esperam o aceite digital. A busca por dia e horário fica em adicionar.
        </Text>
        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Elemento className="elemento" data-maint-id="qmpen2">
          <span className="maint-tag" style={marca.estilo}>qmpen2</span>
        </Elemento>
        <Text style={styles.section}>Pendentes</Text>
        {pending.length === 0 ? (
          <Text style={styles.muted}>Nenhum pedido aguardando aceite.</Text>
        ) : (
          pending.map((hire) => (
            <View key={hire.id} style={styles.card}>
              <Text style={styles.name}>{hire.caregiver.name}</Text>
              <Text style={styles.detail}>
                {hire.titular.name} · {dayLabel(hire.dayOfWeek)} · {formatMinutes(hire.startMinutes)}–{formatMinutes(hire.endMinutes)}
              </Text>
              <Text style={styles.pending}>Aguardando aceite</Text>
              <TouchableOpacity
                onPress={() =>
                  void caregivers
                    .cancelHire(hire.id)
                    .then(() => load(true))
                    .catch((err) => Alert.alert('Cancelar', err instanceof Error ? err.message : 'Falha ao cancelar'))
                }
              >
                <Text style={styles.danger}>Cancelar pedido</Text>
              </TouchableOpacity>
            </View>
          ))
        )}

        <Elemento className="elemento" data-maint-id="qmvin1">
          <span className="maint-tag" style={marca.estilo}>qmvin1</span>
        </Elemento>
        <Text style={styles.section}>Vinculados</Text>
        {rows.length === 0 ? (
          <Text style={styles.muted}>Nenhum cuidador vinculado ainda.</Text>
        ) : (
          rows.map((row) => (
            <View key={`${row.titular.id}-${row.caregiverUserId}`} style={styles.card}>
              <Text style={styles.name}>{row.name}</Text>
              <Text style={styles.detail}>{row.titular.name}</Text>
              {row.slots.length === 0 ? (
                <Text style={styles.muted}>Sem horário aceito na escala.</Text>
              ) : (
                row.slots.map((slot) => (
                  <Text key={`${slot.dayOfWeek}-${slot.startMinutes}`} style={styles.detail}>
                    {dayLabel(slot.dayOfWeek)} · {formatMinutes(slot.startMinutes)}–{formatMinutes(slot.endMinutes)}
                  </Text>
                ))
              )}
              <View style={styles.actions}>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() =>
                    router.push({
                      pathname: '/cuidador-chat',
                      params: {
                        caregiverUserId: row.caregiverUserId,
                        titularUserId: row.titular.id,
                        name: row.name,
                      },
                    })
                  }
                >
                  <Text style={styles.actionText}>CHAT</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.action}
                  onPress={() => {
                    if (!row.phone) {
                      Alert.alert('Telefone', 'Este cuidador não tem telefone cadastrado.');
                      return;
                    }
                    void Linking.openURL(`tel:${row.phone.replace(/\D/g, '')}`);
                  }}
                >
                  <Text style={styles.actionText}>Ligar</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.action} onPress={() => confirmRemove(row)}>
                  <Text style={styles.danger}>Remover</Text>
                </TouchableOpacity>
              </View>
            </View>
          ))
        )}
      </>
  );

  if (embutido) {
    return (
      <View style={styles.embutido}>
        <TouchableOpacity style={styles.addButton} onPress={() => router.push('/buscar-cuidador')}>
          <Ionicons name="person-add" size={18} color={colors.onPrimary} style={{ marginRight: 8 }} />
          <Text style={styles.addButtonText}>Adicionar cuidador</Text>
        </TouchableOpacity>
        {lista}
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <ScrollView
        contentContainerStyle={styles.content}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} colors={[colors.primary]} />}
      >
        {lista}
      </ScrollView>
      <TouchableOpacity
        style={styles.fab}
        onPress={() => router.push('/buscar-cuidador')}
        activeOpacity={0.85}
      >
        <Ionicons name="person-add" size={26} color={colors.onPrimary} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: colors.background },
  embutido: { gap: spacing.sm },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.primary,
    borderRadius: radius.sm,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
  },
  addButtonText: { ...typography.bodySmall, color: colors.onPrimary, fontWeight: '700' },
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.background },
  content: { padding: spacing.lg, gap: spacing.sm, paddingBottom: 96 },
  intro: { ...typography.bodySmall, color: colors.gray },
  section: { ...typography.body, fontWeight: '700', color: colors.text, marginTop: spacing.sm },
  card: { ...cardStyle, gap: spacing.xs },
  name: { ...typography.body, fontWeight: '700', color: colors.text },
  detail: { ...typography.bodySmall, color: colors.gray },
  muted: { ...typography.bodySmall, color: colors.gray },
  pending: { ...typography.caption, color: '#8A5A00', fontWeight: '700' },
  error: { ...typography.bodySmall, color: colors.error },
  danger: { ...typography.bodySmall, color: colors.error, fontWeight: '700' },
  actions: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  action: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  actionText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  fab: {
    position: 'absolute',
    right: spacing.lg,
    bottom: spacing.lg,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
