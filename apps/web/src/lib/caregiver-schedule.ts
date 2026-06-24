export const CAREGIVER_WEEK_DAYS = [
  { value: 1, label: 'Segunda' },
  { value: 2, label: 'Terça' },
  { value: 3, label: 'Quarta' },
  { value: 4, label: 'Quinta' },
  { value: 5, label: 'Sexta' },
  { value: 6, label: 'Sábado' },
  { value: 7, label: 'Domingo' },
] as const;

export const CAREGIVER_WORK_PERIODS = [
  { key: 'morning' as const, value: 'MORNING' as const, label: 'Manhã', shortLabel: 'M' },
  { key: 'afternoon' as const, value: 'AFTERNOON' as const, label: 'Tarde', shortLabel: 'T' },
  { key: 'evening' as const, value: 'EVENING' as const, label: 'Noite', shortLabel: 'N' },
] as const;

export type CaregiverWorkPeriodKey = (typeof CAREGIVER_WORK_PERIODS)[number]['key'];
export type CaregiverWorkPeriodValue = (typeof CAREGIVER_WORK_PERIODS)[number]['value'];

export type CaregiverScheduleSlot = {
  dayOfWeek: number;
  period: CaregiverWorkPeriodValue;
  startMinutes: number;
  endMinutes: number;
};

export type CaregiverSchedulePeriodFields = {
  enabled: boolean;
  startTime: string;
  endTime: string;
};

export type CaregiverScheduleRow = {
  dayOfWeek: number;
  enabled: boolean;
  morning: CaregiverSchedulePeriodFields;
  afternoon: CaregiverSchedulePeriodFields;
  evening: CaregiverSchedulePeriodFields;
};

const DEFAULT_PERIOD_TIMES: Record<CaregiverWorkPeriodKey, { startTime: string; endTime: string }> = {
  morning: { startTime: '08:00', endTime: '12:00' },
  afternoon: { startTime: '13:00', endTime: '18:00' },
  evening: { startTime: '19:00', endTime: '22:00' },
};

function createDefaultPeriod(key: CaregiverWorkPeriodKey, enabled: boolean): CaregiverSchedulePeriodFields {
  return {
    enabled,
    ...DEFAULT_PERIOD_TIMES[key],
  };
}

export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function timeToMinutes(value: string): number {
  const [hours, mins] = value.split(':').map((part) => Number(part));
  return hours * 60 + mins;
}

export function createDefaultScheduleRows(): CaregiverScheduleRow[] {
  return CAREGIVER_WEEK_DAYS.map((day) => {
    const weekday = day.value <= 5;
    return {
      dayOfWeek: day.value,
      enabled: weekday,
      morning: createDefaultPeriod('morning', weekday),
      afternoon: createDefaultPeriod('afternoon', weekday),
      evening: createDefaultPeriod('evening', false),
    };
  });
}

function periodValueToKey(period: CaregiverWorkPeriodValue): CaregiverWorkPeriodKey {
  return CAREGIVER_WORK_PERIODS.find((item) => item.value === period)?.key ?? 'morning';
}

export function rowsToSchedulePayload(rows: CaregiverScheduleRow[]): CaregiverScheduleSlot[] {
  const slots: CaregiverScheduleSlot[] = [];

  for (const row of rows) {
    if (!row.enabled) continue;

    for (const periodDef of CAREGIVER_WORK_PERIODS) {
      const period = row[periodDef.key];
      if (!period.enabled) continue;

      slots.push({
        dayOfWeek: row.dayOfWeek,
        period: periodDef.value,
        startMinutes: timeToMinutes(period.startTime),
        endMinutes: timeToMinutes(period.endTime),
      });
    }
  }

  return slots;
}

export function slotsToScheduleRows(
  slots: CaregiverScheduleSlot[],
  fallback: CaregiverScheduleRow[] = createDefaultScheduleRows(),
): CaregiverScheduleRow[] {
  const normalized = slots.map((slot) => ({
    ...slot,
    period: slot.period ?? 'MORNING',
  }));

  const byDayPeriod = new Map<string, CaregiverScheduleSlot>();
  for (const slot of normalized) {
    byDayPeriod.set(`${slot.dayOfWeek}-${slot.period}`, slot);
  }

  return fallback.map((row) => {
    const nextRow: CaregiverScheduleRow = {
      ...row,
      enabled: false,
      morning: createDefaultPeriod('morning', false),
      afternoon: createDefaultPeriod('afternoon', false),
      evening: createDefaultPeriod('evening', false),
    };

    let hasAnyPeriod = false;

    for (const periodDef of CAREGIVER_WORK_PERIODS) {
      const slot = byDayPeriod.get(`${row.dayOfWeek}-${periodDef.value}`);
      if (!slot) continue;

      hasAnyPeriod = true;
      nextRow[periodDef.key] = {
        enabled: true,
        startTime: minutesToTime(slot.startMinutes),
        endTime: minutesToTime(slot.endMinutes),
      };
    }

    if (hasAnyPeriod) {
      nextRow.enabled = true;
    }

    return nextRow;
  });
}

export function formatScheduleSummary(slots: CaregiverScheduleSlot[]): string {
  if (slots.length === 0) return 'Sem horários';

  const byDay = new Map<number, CaregiverScheduleSlot[]>();
  for (const slot of slots) {
    const list = byDay.get(slot.dayOfWeek) ?? [];
    list.push(slot);
    byDay.set(slot.dayOfWeek, list);
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a - b)
    .map(([dayOfWeek, daySlots]) => {
      const label = CAREGIVER_WEEK_DAYS.find((day) => day.value === dayOfWeek)?.label ?? `D${dayOfWeek}`;
      const periods = daySlots
        .slice()
        .sort((a, b) => {
          const order = (p: CaregiverWorkPeriodValue) =>
            CAREGIVER_WORK_PERIODS.findIndex((item) => item.value === (p ?? 'MORNING'));
          return order(a.period) - order(b.period);
        })
        .map((slot) => {
          const short =
            CAREGIVER_WORK_PERIODS.find((item) => item.value === (slot.period ?? 'MORNING'))?.shortLabel ?? 'M';
          return `${short}${minutesToTime(slot.startMinutes)}-${minutesToTime(slot.endMinutes)}`;
        })
        .join(',');
      return `${label.slice(0, 3)} ${periods}`;
    })
    .join(' · ');
}

export function formatScheduleDayRange(slots: CaregiverScheduleSlot[]): string {
  const days = [...new Set(slots.map((slot) => slot.dayOfWeek))].sort((a, b) => a - b);
  if (days.length === 0) return '—';

  const label = (day: number) =>
    CAREGIVER_WEEK_DAYS.find((item) => item.value === day)?.label.slice(0, 3) ?? `D${day}`;

  const groups: number[][] = [];
  let current = [days[0]];

  for (let index = 1; index < days.length; index += 1) {
    if (days[index] === days[index - 1] + 1) {
      current.push(days[index]);
    } else {
      groups.push(current);
      current = [days[index]];
    }
  }
  groups.push(current);

  return groups
    .map((group) => (group.length === 1 ? label(group[0]) : `${label(group[0])}–${label(group[group.length - 1])}`))
    .join(', ');
}

export function formatSchedulePeriodTags(slots: CaregiverScheduleSlot[]): string[] {
  const used = new Set(slots.map((slot) => slot.period ?? 'MORNING'));
  return CAREGIVER_WORK_PERIODS.filter((period) => used.has(period.value)).map((period) => period.shortLabel);
}

export function formatSchedulePreviewLines(slots: CaregiverScheduleSlot[]): string[] {
  if (slots.length === 0) return ['Sem horários cadastrados'];

  const byDay = new Map<number, CaregiverScheduleSlot[]>();
  for (const slot of slots) {
    const list = byDay.get(slot.dayOfWeek) ?? [];
    list.push(slot);
    byDay.set(slot.dayOfWeek, list);
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a - b)
    .map(([dayOfWeek, daySlots]) => {
      const dayLabel = CAREGIVER_WEEK_DAYS.find((day) => day.value === dayOfWeek)?.label ?? `Dia ${dayOfWeek}`;
      const periods = daySlots
        .slice()
        .sort((a, b) => {
          const order = (p: CaregiverWorkPeriodValue) =>
            CAREGIVER_WORK_PERIODS.findIndex((item) => item.value === (p ?? 'MORNING'));
          return order(a.period) - order(b.period);
        })
        .map((slot) => {
          const periodLabel =
            CAREGIVER_WORK_PERIODS.find((item) => item.value === (slot.period ?? 'MORNING'))?.label ?? 'Manhã';
          return `${periodLabel} ${minutesToTime(slot.startMinutes)}–${minutesToTime(slot.endMinutes)}`;
        })
        .join(' · ');
      return `${dayLabel}: ${periods}`;
    });
}

export function updateScheduleRowPeriod(
  rows: CaregiverScheduleRow[],
  dayOfWeek: number,
  periodKey: CaregiverWorkPeriodKey,
  patch: Partial<CaregiverSchedulePeriodFields>,
): CaregiverScheduleRow[] {
  return rows.map((row) =>
    row.dayOfWeek === dayOfWeek ? { ...row, [periodKey]: { ...row[periodKey], ...patch } } : row,
  );
}
