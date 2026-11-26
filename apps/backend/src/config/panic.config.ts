/** S4.P4 (SUG-016): duracoes padrao do audio de emergencia quando o APK nao informa. */
function positiveSeconds(raw: string | undefined, fallback: number): number {
  const parsed = Number(raw);
  return Number.isFinite(parsed) && parsed >= 1 ? Math.floor(parsed) : fallback;
}

export function panicAudioDurationS(): number {
  return positiveSeconds(process.env.PANIC_AUDIO_DURATION_S, 30);
}

/** Evento de saude pode exigir janela maior. */
export function healthAudioDurationS(): number {
  return positiveSeconds(process.env.HEALTH_AUDIO_DURATION_S, 45);
}

export function defaultAudioDurationS(
  eventType: string | null | undefined,
  settings?: { panicAudioDurationS?: number; healthAudioDurationS?: number } | null,
): number {
  if (eventType === 'HEALTH') {
    return clampAudioDurationS(settings?.healthAudioDurationS, healthAudioDurationS());
  }
  return clampAudioDurationS(settings?.panicAudioDurationS, panicAudioDurationS());
}

export function audioDurationsFromSettings(
  settings?: { panicAudioDurationS?: number; healthAudioDurationS?: number } | null,
): { panicS: number; healthS: number } {
  return {
    panicS: defaultAudioDurationS('PANIC', settings),
    healthS: defaultAudioDurationS('HEALTH', settings),
  };
}
export function clampAudioDurationS(value: unknown, fallback: number): number {
  const n = Math.floor(Number(value));
  const base = Number.isFinite(n) ? n : fallback;
  return Math.min(180, Math.max(5, base));
}

/** S4.P4 (SUG-021): origem do ponto de rastro. */
export const TRAIL_SOURCES = ['LIVE', 'OFFLINE_SYNC', 'MANUAL'] as const;
export type TrailSource = (typeof TRAIL_SOURCES)[number];
