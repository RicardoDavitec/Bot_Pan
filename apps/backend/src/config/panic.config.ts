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

export function defaultAudioDurationS(eventType: string | null | undefined): number {
  return eventType === 'HEALTH' ? healthAudioDurationS() : panicAudioDurationS();
}

/** S4.P4 (SUG-021): origem do ponto de rastro. */
export const TRAIL_SOURCES = ['LIVE', 'OFFLINE_SYNC', 'MANUAL'] as const;
export type TrailSource = (typeof TRAIL_SOURCES)[number];
