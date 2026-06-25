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
import { useFocusEffect } from 'expo-router';
import { caregivers, type CaregiverScheduleSlot } from '@/lib/api';
import {
  CAREGIVER_WORK_PERIODS,
  groupCaregiverScheduleByDay,
} from '@/lib/caregiver-schedule-display';
import { colors, spacing, radius, typography, cardStyle } from '@/lib/theme';

function formatSlotRange(slot: CaregiverScheduleSlot): string {
  const start = `${String(Math.floor(slot.startMinutes / 60)).padStart(2, '0')}:${String(slot.startMinutes % 60).padStart(2, '0')}`;
  const end =
    slot.endMinutes === 1440
      ? '24:00'
      : `${String(Math.floor(slot.endMinutes / 60)).padStart(2, '0')}:${String(slot.endMinutes % 60).padStart(2, '0')}`;
  return `${start} – ${end}`;
}

export default function CaregiverScheduleScreen() {
  const [slots, setSlots] = useState<CaregiverScheduleSlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState('');

  function load(background = false) {
    if (!background) setLoading(true);
    else setRefreshing(true);
    setError('');

    caregivers
      .me()
      .then((profile) => setSlots(profile.schedules ?? []))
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

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  if (error && slots.length === 0) {
    return (
      <View style={[styles.centered, styles.errorBox]}>
        <Text style={styles.error}>{error}</Text>
        <TouchableOpacity style={styles.retryButton} onPress={() => load(false)}>
          <Text style={styles.retryButtonText}>Tentar novamente</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const grouped = groupCaregiverScheduleByDay(slots);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={() => load(true)} />}
    >
      <Text style={styles.subtitle}>
        Horários cadastrados pela administração. Períodos ausentes não aparecem na lista.
      </Text>

      {grouped.length === 0 ? (
        <View style={styles.card}>
          <Text style={styles.emptyText}>Sem horários cadastrados.</Text>
        </View>
      ) : (
        grouped.map(({ day, slots: daySlots }) => (
          <View key={day.value} style={styles.card}>
            <Text style={styles.dayTitle}>{day.label}</Text>
            {daySlots.map((slot) => {
              const periodLabel =
                CAREGIVER_WORK_PERIODS.find((item) => item.value === slot.period)?.label ?? slot.period;
              return (
                <View key={`${slot.dayOfWeek}-${slot.period}`} style={styles.slotRow}>
                  <Text style={styles.periodLabel}>{periodLabel}</Text>
                  <Text style={styles.slotRange}>{formatSlotRange(slot)}</Text>
                </View>
              );
            })}
          </View>
        ))
      )}
    </ScrollView>
  );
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
  dayTitle: { ...typography.body, fontWeight: '700', color: colors.primary },
  slotRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: spacing.md,
  },
  periodLabel: { ...typography.bodySmall, color: colors.text, fontWeight: '600' },
  slotRange: { ...typography.bodySmall, color: colors.gray },
  emptyText: { ...typography.body, color: colors.gray, textAlign: 'center' },
});
