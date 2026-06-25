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

export const CAREGIVER_ABSENT_TIME = '00:00';

export type CaregiverWorkPeriodKey = (typeof CAREGIVER_WORK_PERIODS)[number]['key'];
export type CaregiverWorkPeriodValue = (typeof CAREGIVER_WORK_PERIODS)[number]['value'];

export type CaregiverScheduleSlot = {
  dayOfWeek: number;
  period: CaregiverWorkPeriodValue;
  startMinutes: number;
  endMinutes: number;
};

export type CaregiverSchedulePeriodFields = {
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

function createAbsentPeriod(): CaregiverSchedulePeriodFields {
  return { startTime: CAREGIVER_ABSENT_TIME, endTime: CAREGIVER_ABSENT_TIME };
}

export function minutesToTime(minutes: number): string {
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
}

export function parseTimeToMinutes(value: string): number | null {
  if (!value || !/^\d{2}:\d{2}$/.test(value)) return null;

  const [hours, mins] = value.split(':').map((part) => Number(part));
  if (Number.isNaN(hours) || Number.isNaN(mins) || hours < 0 || hours > 23 || mins < 0 || mins > 59) {
    return null;
  }

  return hours * 60 + mins;
}

export function timeToMinutes(value: string): number {
  return parseTimeToMinutes(value) ?? 0;
}

/** Período ausente: 00:00 – 00:00 */
export function isPeriodAbsent(period: CaregiverSchedulePeriodFields): boolean {
  return period.startTime === CAREGIVER_ABSENT_TIME && period.endTime === CAREGIVER_ABSENT_TIME;
}

export function isPeriodSpecified(period: CaregiverSchedulePeriodFields): boolean {
  return !isPeriodAbsent(period);
}

/** Meia-noite (00:00) como fim do turno equivale a 1440 minutos quando início > 0. */
export function normalizeEndMinutes(startMinutes: number, endMinutes: number): number {
  if (endMinutes === 0 && startMinutes > 0) return 1440;
  return endMinutes;
}

export function createDefaultScheduleRows(): CaregiverScheduleRow[] {
  return CAREGIVER_WEEK_DAYS.map((day) => ({
    dayOfWeek: day.value,
    enabled: false,
    morning: createAbsentPeriod(),
    afternoon: createAbsentPeriod(),
    evening: createAbsentPeriod(),
  }));
}

export function setScheduleDayEnabled(
  rows: CaregiverScheduleRow[],
  dayOfWeek: number,
  enabled: boolean,
): CaregiverScheduleRow[] {
  return rows.map((row) => (row.dayOfWeek === dayOfWeek ? { ...row, enabled } : row));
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

export function validateScheduleRows(rows: CaregiverScheduleRow[]): string | null {
  for (const row of rows) {
    if (!row.enabled) continue;

    const dayLabel = CAREGIVER_WEEK_DAYS.find((day) => day.value === row.dayOfWeek)?.label ?? `Dia ${row.dayOfWeek}`;
    let specifiedCount = 0;

    for (const periodDef of CAREGIVER_WORK_PERIODS) {
      const period = row[periodDef.key];
      if (isPeriodAbsent(period)) continue;

      specifiedCount += 1;
      const startMinutes = parseTimeToMinutes(period.startTime);
      const endRaw = parseTimeToMinutes(period.endTime);

      if (startMinutes === null || endRaw === null) {
        return `Horário inválido em ${dayLabel} (${periodDef.label}): informe início e fim válidos`;
      }

      if (startMinutes === 0 && endRaw === 0) {
        return `Horário inválido em ${dayLabel} (${periodDef.label}): use 00:00–00:00 apenas para período ausente`;
      }

      const endMinutes = normalizeEndMinutes(startMinutes, endRaw);
      if (endMinutes <= startMinutes) {
        return `Horário inválido em ${dayLabel} (${periodDef.label}): fim deve ser após o início`;
      }
    }

    if (specifiedCount === 0) {
      return `Em ${dayLabel}, informe ao menos um período com horário de trabalho ou desmarque o dia`;
    }
  }

  return null;
}

function collectScheduleSlots(rows: CaregiverScheduleRow[]): CaregiverScheduleSlot[] {
  const slots: CaregiverScheduleSlot[] = [];

  for (const row of rows) {
    if (!row.enabled) continue;

    for (const periodDef of CAREGIVER_WORK_PERIODS) {
      const period = row[periodDef.key];
      if (isPeriodAbsent(period)) continue;

      const startMinutes = parseTimeToMinutes(period.startTime);
      const endRaw = parseTimeToMinutes(period.endTime);
      if (startMinutes === null || endRaw === null) continue;
      if (startMinutes === 0 && endRaw === 0) continue;

      const endMinutes = normalizeEndMinutes(startMinutes, endRaw);
      if (endMinutes <= startMinutes) continue;

      slots.push({
        dayOfWeek: row.dayOfWeek,
        period: periodDef.value,
        startMinutes,
        endMinutes,
      });
    }
  }

  return slots;
}

export function rowsToSchedulePayload(rows: CaregiverScheduleRow[]): CaregiverScheduleSlot[] {
  const validationError = validateScheduleRows(rows);
  if (validationError) {
    throw new Error(validationError);
  }

  return collectScheduleSlots(rows);
}

export function rowsToSchedulePayloadSafe(rows: CaregiverScheduleRow[]): CaregiverScheduleSlot[] {
  return collectScheduleSlots(rows);
}

/** Após gravação bem-sucedida: dias desmarcados voltam com períodos 00:00–00:00. */
export function normalizeScheduleRowsAfterSave(rows: CaregiverScheduleRow[]): CaregiverScheduleRow[] {
  return rows.map((row) => {
    if (row.enabled) return row;

    return {
      ...row,
      morning: createAbsentPeriod(),
      afternoon: createAbsentPeriod(),
      evening: createAbsentPeriod(),
    };
  });
}

export function slotsToScheduleRows(
  slots: CaregiverScheduleSlot[],
  fallback: CaregiverScheduleRow[] = createDefaultScheduleRows(),
): CaregiverScheduleRow[] {
  const byDayPeriod = new Map<string, CaregiverScheduleSlot>();
  for (const slot of slots) {
    byDayPeriod.set(`${slot.dayOfWeek}-${slot.period ?? 'MORNING'}`, slot);
  }

  return fallback.map((row) => {
    const nextRow: CaregiverScheduleRow = {
      dayOfWeek: row.dayOfWeek,
      enabled: false,
      morning: createAbsentPeriod(),
      afternoon: createAbsentPeriod(),
      evening: createAbsentPeriod(),
    };

    let hasAnyPeriod = false;

    for (const periodDef of CAREGIVER_WORK_PERIODS) {
      const slot = byDayPeriod.get(`${row.dayOfWeek}-${periodDef.value}`);
      if (!slot) continue;

      hasAnyPeriod = true;
      nextRow[periodDef.key] = {
        startTime: minutesToTime(slot.startMinutes),
        endTime: minutesToTime(slot.endMinutes === 1440 ? 0 : slot.endMinutes),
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
          const endDisplay = slot.endMinutes === 1440 ? CAREGIVER_ABSENT_TIME : minutesToTime(slot.endMinutes);
          return `${short}${minutesToTime(slot.startMinutes)}-${endDisplay === CAREGIVER_ABSENT_TIME ? '24:00' : endDisplay}`;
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
          const endLabel =
            slot.endMinutes === 1440 ? '24:00' : minutesToTime(slot.endMinutes);
          return `${periodLabel} ${minutesToTime(slot.startMinutes)}–${endLabel}`;
        })
        .join(' · ');
      return `${dayLabel}: ${periods}`;
    });
}
