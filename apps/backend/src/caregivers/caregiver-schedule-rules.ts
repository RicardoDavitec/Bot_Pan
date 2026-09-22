export type ScheduleInterval = {
  dayOfWeek: number;
  startMinutes: number;
  endMinutes: number;
  healthUserId?: string | null;
};

export function periodFromStart(startMinutes: number): 'MORNING' | 'AFTERNOON' | 'EVENING' {
  if (startMinutes < 12 * 60) return 'MORNING';
  if (startMinutes < 18 * 60) return 'AFTERNOON';
  return 'EVENING';
}

export function assertCaregiverScheduleRules(slots: ScheduleInterval[], minGapMinutes: number): void {
  const gap = Number.isFinite(minGapMinutes) ? Math.max(0, Math.floor(minGapMinutes)) : 0;
  const byDay = new Map<number, ScheduleInterval[]>();

  for (const slot of slots) {
    if (slot.endMinutes <= slot.startMinutes) {
      throw new Error(`Horário inválido no dia ${slot.dayOfWeek}: fim deve ser maior que início`);
    }
    const list = byDay.get(slot.dayOfWeek) ?? [];
    list.push(slot);
    byDay.set(slot.dayOfWeek, list);
  }

  for (const [day, list] of byDay.entries()) {
    const sorted = [...list].sort(
      (a, b) => a.startMinutes - b.startMinutes || a.endMinutes - b.endMinutes,
    );

    for (let i = 0; i < sorted.length; i += 1) {
      for (let j = i + 1; j < sorted.length; j += 1) {
        const a = sorted[i];
        const b = sorted[j];
        if (a.startMinutes < b.endMinutes && b.startMinutes < a.endMinutes) {
          throw new Error(`Conflito de horário no dia ${day}: intervalos se sobrepõem`);
        }
      }
    }

    const assigned = sorted.filter((slot) => slot.healthUserId);
    for (let i = 0; i < assigned.length; i += 1) {
      for (let j = i + 1; j < assigned.length; j += 1) {
        const a = assigned[i];
        const b = assigned[j];
        if (a.healthUserId === b.healthUserId) continue;
        const earlier = a.startMinutes <= b.startMinutes ? a : b;
        const later = earlier === a ? b : a;
        if (later.startMinutes < earlier.endMinutes + gap) {
          throw new Error(
            `Intervalo de trânsito insuficiente no dia ${day}: mínimo ${gap} min entre titulares diferentes`,
          );
        }
      }
    }
  }
}
