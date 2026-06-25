export const CAREGIVER_WEEK_DAYS = [
  { value: 1, label: 'Segunda-feira' },
  { value: 2, label: 'Terça-feira' },
  { value: 3, label: 'Quarta-feira' },
  { value: 4, label: 'Quinta-feira' },
  { value: 5, label: 'Sexta-feira' },
  { value: 6, label: 'Sábado' },
  { value: 7, label: 'Domingo' },
] as const;

export const CAREGIVER_WORK_PERIODS = [
  { value: 'MORNING' as const, label: 'Manhã' },
  { value: 'AFTERNOON' as const, label: 'Tarde' },
  { value: 'EVENING' as const, label: 'Noite' },
] as const;

export type CaregiverScheduleSlot = {
  dayOfWeek: number;
  period: string;
  startMinutes: number;
  endMinutes: number;
};

function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

function formatSlotRange(slot: CaregiverScheduleSlot): string {
  const endDisplay = slot.endMinutes === 1440 ? '24:00' : minutesToTime(slot.endMinutes);
  return `${minutesToTime(slot.startMinutes)} – ${endDisplay}`;
}

export function formatCaregiverScheduleSummary(slots: CaregiverScheduleSlot[]): string {
  if (slots.length === 0) return 'Sem horários cadastrados';

  const byDay = new Map<number, CaregiverScheduleSlot[]>();
  for (const slot of slots) {
    const list = byDay.get(slot.dayOfWeek) ?? [];
    list.push(slot);
    byDay.set(slot.dayOfWeek, list);
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a - b)
    .map(([dayOfWeek, daySlots]) => {
      const label = CAREGIVER_WEEK_DAYS.find((day) => day.value === dayOfWeek)?.label ?? `Dia ${dayOfWeek}`;
      const periods = daySlots
        .slice()
        .sort((a, b) => {
          const order = (period: string) =>
            CAREGIVER_WORK_PERIODS.findIndex((item) => item.value === period);
          return order(a.period) - order(b.period);
        })
        .map((slot) => {
          const periodLabel =
            CAREGIVER_WORK_PERIODS.find((item) => item.value === slot.period)?.label ?? slot.period;
          return `${periodLabel}: ${formatSlotRange(slot)}`;
        })
        .join(' · ');
      return `${label}: ${periods}`;
    })
    .join('\n');
}

export function groupCaregiverScheduleByDay(slots: CaregiverScheduleSlot[]) {
  const byDay = new Map<number, CaregiverScheduleSlot[]>();
  for (const slot of slots) {
    const list = byDay.get(slot.dayOfWeek) ?? [];
    list.push(slot);
    byDay.set(slot.dayOfWeek, list);
  }

  return CAREGIVER_WEEK_DAYS.map((day) => ({
    day,
    slots: (byDay.get(day.value) ?? []).slice().sort((a, b) => {
      const order = (period: string) =>
        CAREGIVER_WORK_PERIODS.findIndex((item) => item.value === period);
      return order(a.period) - order(b.period);
    }),
  })).filter((entry) => entry.slots.length > 0);
}
