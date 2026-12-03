import { useCallback, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  RefreshControl,
  TouchableOpacity,
  Modal,
  Alert,
} from 'react-native';
import { useFocusEffect } from 'expo-router';
import { AppTextInput } from '@/components/AppTextInput';
import { caregivers, type CaregiverHealthUser, type CaregiverScheduleSlot } from '@/lib/api';
import { CAREGIVER_WEEK_DAYS, CAREGIVER_WORK_PERIODS } from '@/lib/caregiver-schedule-display';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';
import { Elemento, useMarcaManutencao } from '@/components/ElementoManutencao';

type DraftSlot = { key: string; healthUserId: string; start: string; end: string };

function formatMinutes(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function parseTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})$/.exec(value.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const mins = Number(match[2]);
  if (hours > 24 || mins > 59) return null;
  if (hours === 24 && mins !== 0) return null;
  return hours * 60 + mins;
}

function periodLabel(period: string) {
  return CAREGIVER_WORK_PERIODS.find((item) => item.value === period)?.label ?? period;
}

export default function CaregiverScheduleScreen() {
  const marca = useMarcaManutencao();
  const [slots, setSlots] = useState<CaregiverScheduleSlot[]>([]);
  const [healthUsers, setHealthUsers] = useState<CaregiverHealthUser[]>([]);
  const [gapMinutes, setGapMinutes] = useState(10);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [editDay, setEditDay] = useState<number | null>(null);
  const [drafts, setDrafts] = useState<DraftSlot[]>([]);

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');

    Promise.all([caregivers.me(), caregivers.transitGap().catch(() => ({ minutes: 10 }))])
      .then(([profile, gap]) => {
        setSlots(profile.schedules ?? []);
        setHealthUsers(profile.healthUsers.filter((user) => user.active));
        setGapMinutes(gap.minutes ?? 10);
      })
      .catch((err) => {
        setError(err instanceof Error ? err.message : 'Falha ao carregar escala');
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

  function openEdit(dayOfWeek: number) {
    const daySlots = slots
      .filter((slot) => slot.dayOfWeek === dayOfWeek && slot.healthUserId)
      .sort((a, b) => a.startMinutes - b.startMinutes);
    setDrafts(
      daySlots.map((slot) => ({
        key: slot.id ?? `${slot.healthUserId}-${slot.startMinutes}`,
        healthUserId: slot.healthUserId ?? '',
        start: formatMinutes(slot.startMinutes),
        end: formatMinutes(slot.endMinutes),
      })),
    );
    setEditDay(dayOfWeek);
  }

  function addDraft() {
    setDrafts((current) => [
      ...current,
      {
        key: `${Date.now()}`,
        healthUserId: healthUsers[0]?.id ?? '',
        start: '08:00',
        end: '12:00',
      },
    ]);
  }

  async function saveDay() {
    if (editDay == null) return;
    const parsed = drafts.map((draft) => {
      const startMinutes = parseTime(draft.start);
      const endMinutes = parseTime(draft.end);
      return { draft, startMinutes, endMinutes };
    });
    if (parsed.some((item) => item.startMinutes == null || item.endMinutes == null || !item.draft.healthUserId)) {
      Alert.alert('Horário inválido', 'Preencha titular, início e fim no formato HH:MM.');
      return;
    }
    setSaving(true);
    try {
      const profile = await caregivers.replaceDay({
        dayOfWeek: editDay,
        slots: parsed.map((item) => ({
          healthUserId: item.draft.healthUserId,
          startMinutes: item.startMinutes as number,
          endMinutes: item.endMinutes as number,
        })),
      });
      setSlots(profile.schedules ?? []);
      setEditDay(null);
    } catch (err) {
      Alert.alert('Não foi possível salvar', err instanceof Error ? err.message : 'Falha ao salvar o dia');
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && slots.length === 0 && healthUsers.length === 0) {
    return (
      <View style={[styles.centered, styles.errorBox]}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => load(false)}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const dayLabel = CAREGIVER_WEEK_DAYS.find((day) => day.value === editDay)?.label ?? '';

  return (
    <>
      <Elemento className="elemento elemento-painel" data-maint-id="pcage1">
        <span className="maint-tag" style={marca.estilo}>pcage1</span>
      </Elemento>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
      >
        <Text style={styles.subtitle}>
          Cada dia pode ter blocos de titulares diferentes. Entre titulares distintos o intervalo mínimo é de {gapMinutes} min.
          O mesmo titular pode encostar um bloco no outro.
        </Text>

        {CAREGIVER_WEEK_DAYS.map((day) => {
          const daySlots = slots
            .filter((slot) => slot.dayOfWeek === day.value)
            .sort((a, b) => a.startMinutes - b.startMinutes);
          const rows = buildRows(daySlots);
          return (
            <View key={day.value} style={styles.card}>
              <View style={styles.dayHeader}>
                <Elemento className="elemento" data-maint-id="qmesc1">
                  <span className="maint-tag" style={marca.estilo}>qmesc1</span>
                </Elemento>
                <Text style={styles.dayTitle}>{day.label}</Text>
                <TouchableOpacity style={styles.editButton} onPress={() => openEdit(day.value)}>
                  <Text style={styles.editButtonText}>EDITAR</Text>
                </TouchableOpacity>
              </View>
              {rows.length === 0 ? (
                <Text style={styles.emptyText}>Sem horários neste dia.</Text>
              ) : (
                rows.map((row, index) =>
                  row.kind === 'gap' ? (
                    <View key={`gap-${index}`} style={styles.gapRow}>
                      <Text style={styles.gapLabel}>Intervalo (mín. {gapMinutes} min)</Text>
                      <Text style={styles.gapRange}>
                        {formatMinutes(row.start)} – {formatMinutes(row.end)}
                      </Text>
                    </View>
                  ) : (
                    <View key={row.slot.id ?? `${row.slot.healthUserId}-${row.slot.startMinutes}`} style={styles.slotRow}>
                      <Text style={styles.periodLabel}>
                        {periodLabel(row.slot.period)}
                        {row.slot.healthUserName ? ` · ${row.slot.healthUserName}` : ''}
                      </Text>
                      <Text style={styles.slotRange}>
                        {formatMinutes(row.slot.startMinutes)} – {formatMinutes(row.slot.endMinutes)}
                      </Text>
                    </View>
                  ),
                )
              )}
            </View>
          );
        })}
      </ScrollView>

      <Modal visible={editDay != null} animationType="slide" transparent>
        <View style={styles.modalOverlay}>
          <ScrollView
            contentContainerStyle={styles.modalCard}
            keyboardShouldPersistTaps="handled"
            automaticallyAdjustKeyboardInsets
          >
            <Elemento className="elemento" data-maint-id="jedia1">
              <span className="maint-tag" style={marca.estilo}>jedia1</span>
            </Elemento>
            <Text style={styles.dayTitle}>{dayLabel}</Text>
            <Text style={styles.subtitle}>Intervalo mínimo entre titulares diferentes: {gapMinutes} min.</Text>
            {healthUsers.length === 0 ? (
              <Text style={styles.emptyText}>Vincule um titular saúde antes de montar a escala.</Text>
            ) : null}
            {drafts.map((draft) => (
              <View key={draft.key} style={styles.draftCard}>
                <View style={styles.chipRow}>
                  {healthUsers.map((user) => (
                    <TouchableOpacity
                      key={user.id}
                      style={[styles.chip, draft.healthUserId === user.id && styles.chipOn]}
                      onPress={() =>
                        setDrafts((current) =>
                          current.map((item) => (item.key === draft.key ? { ...item, healthUserId: user.id } : item)),
                        )
                      }
                    >
                      <Text style={[styles.chipText, draft.healthUserId === user.id && styles.chipTextOn]}>
                        {user.name}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
                <View style={styles.timeRow}>
                  <AppTextInput
                    style={styles.timeInput}
                    value={draft.start}
                    onChangeText={(start) =>
                      setDrafts((current) => current.map((item) => (item.key === draft.key ? { ...item, start } : item)))
                    }
                    placeholder="08:00"
                  />
                  <AppTextInput
                    style={styles.timeInput}
                    value={draft.end}
                    onChangeText={(end) =>
                      setDrafts((current) => current.map((item) => (item.key === draft.key ? { ...item, end } : item)))
                    }
                    placeholder="12:00"
                  />
                </View>
                <TouchableOpacity
                  onPress={() => setDrafts((current) => current.filter((item) => item.key !== draft.key))}
                >
                  <Text style={styles.removeText}>Remover bloco</Text>
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.secondaryButton} onPress={addDraft} disabled={healthUsers.length === 0}>
              <Text style={styles.secondaryButtonText}>Adicionar bloco</Text>
            </TouchableOpacity>
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.secondaryButton} onPress={() => setEditDay(null)} disabled={saving}>
                <Text style={styles.secondaryButtonText}>Cancelar</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.retryButton} onPress={() => void saveDay()} disabled={saving}>
                <Text style={styles.retryButtonText}>{saving ? 'Salvando...' : 'Salvar dia'}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </>
  );
}

function buildRows(daySlots: CaregiverScheduleSlot[]) {
  const rows: Array<
    | { kind: 'slot'; slot: CaregiverScheduleSlot }
    | { kind: 'gap'; start: number; end: number }
  > = [];
  daySlots.forEach((slot, index) => {
    rows.push({ kind: 'slot', slot });
    const next = daySlots[index + 1];
    if (!next || !slot.healthUserId || !next.healthUserId || slot.healthUserId === next.healthUserId) return;
    if (next.startMinutes > slot.endMinutes) {
      rows.push({ kind: 'gap', start: slot.endMinutes, end: next.startMinutes });
    }
  });
  return rows;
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
  subtitle: { ...typography.bodySmall, color: colors.gray },
  card: { ...cardStyle, gap: spacing.sm },
  dayHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  dayTitle: { ...typography.body, fontWeight: '700', color: colors.primary },
  editButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  editButtonText: { ...typography.caption, color: colors.primary, fontWeight: '700' },
  slotRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: spacing.md },
  periodLabel: { ...typography.bodySmall, color: colors.text, fontWeight: '600', flex: 1 },
  slotRange: { ...typography.bodySmall, color: colors.gray },
  gapRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: '#FFF4D6',
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
  },
  gapLabel: { ...typography.caption, color: '#8A5A00', fontWeight: '700' },
  gapRange: { ...typography.caption, color: '#8A5A00' },
  emptyText: { ...typography.bodySmall, color: colors.gray },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)', justifyContent: 'flex-end' },
  modalCard: {
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.sm,
    borderTopLeftRadius: radius.md,
    borderTopRightRadius: radius.md,
  },
  draftCard: { ...cardStyle, gap: spacing.sm },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.xs },
  chip: { borderWidth: 1, borderColor: colors.border, borderRadius: radius.sm, paddingHorizontal: spacing.sm, paddingVertical: spacing.xs },
  chipOn: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { ...typography.caption, color: colors.text },
  chipTextOn: { color: colors.onPrimary },
  timeRow: { flexDirection: 'row', gap: spacing.sm },
  timeInput: {
    flex: 1,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.sm,
    padding: spacing.sm,
    color: colors.text,
  },
  removeText: { ...typography.caption, color: colors.error },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.primary,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  secondaryButtonText: { ...typography.bodySmall, color: colors.primary, fontWeight: '700' },
  modalActions: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.sm, marginTop: spacing.sm },
});
