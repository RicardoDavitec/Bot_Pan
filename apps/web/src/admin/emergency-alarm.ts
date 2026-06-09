const RING_INTERVAL_MS = 2000;
const VIBRATE_PATTERN = [300, 150, 300, 150, 500, 600];

let audioCtx: AudioContext | null = null;
let ringTimer: ReturnType<typeof setInterval> | null = null;
let vibrateTimer: ReturnType<typeof setInterval> | null = null;
let activeEventType: string | null = null;

function canUseAudio(): boolean {
  return typeof window !== 'undefined' && typeof window.AudioContext !== 'undefined';
}

function canVibrate(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
}

export function isEmergencyAlarmAudioUnlocked(): boolean {
  return Boolean(audioCtx && audioCtx.state === 'running');
}

export async function ensureEmergencyAlarmAudio(): Promise<AudioContext | null> {
  if (!canUseAudio()) return null;

  if (!audioCtx) {
    audioCtx = new AudioContext();
  }

  if (audioCtx.state === 'suspended') {
    try {
      await audioCtx.resume();
    } catch {
      return null;
    }
  }

  return audioCtx.state === 'running' ? audioCtx : null;
}

/** Desbloqueia AudioContext na primeira interação do operador no painel admin. */
export function setupEmergencyAlarmUnlock(): () => void {
  if (typeof document === 'undefined') {
    return () => {};
  }

  const unlock = () => {
    void ensureEmergencyAlarmAudio();
  };

  document.addEventListener('pointerdown', unlock, { passive: true });
  document.addEventListener('keydown', unlock);

  return () => {
    document.removeEventListener('pointerdown', unlock);
    document.removeEventListener('keydown', unlock);
  };
}

function playRingBurst(ctx: AudioContext, eventType: string) {
  const base = eventType === 'HEALTH' ? 740 : 920;
  const tones = [base, base + 140];

  tones.forEach((frequency, index) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = index % 2 === 0 ? 'square' : 'sawtooth';
    osc.frequency.value = frequency;
    gain.gain.value = 0.0001;
    osc.connect(gain);
    gain.connect(ctx.destination);

    const start = ctx.currentTime + index * 0.28;
    const duration = 0.42;
    gain.gain.exponentialRampToValueAtTime(0.28, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    osc.start(start);
    osc.stop(start + duration + 0.05);
  });
}

function startVibrationLoop() {
  if (!canVibrate()) return;

  const pulse = () => navigator.vibrate(VIBRATE_PATTERN);
  pulse();
  vibrateTimer = setInterval(pulse, RING_INTERVAL_MS);
}

export async function startEmergencyAlarm(eventType: string): Promise<boolean> {
  activeEventType = eventType;

  const ctx = await ensureEmergencyAlarmAudio();
  if (!ctx) {
    startVibrationLoop();
    return false;
  }

  stopEmergencyAlarm(false);

  const burst = () => playRingBurst(ctx, eventType);
  burst();
  ringTimer = setInterval(burst, RING_INTERVAL_MS);
  startVibrationLoop();

  return true;
}

export function stopEmergencyAlarm(resetContext = true) {
  if (ringTimer) {
    clearInterval(ringTimer);
    ringTimer = null;
  }

  if (vibrateTimer) {
    clearInterval(vibrateTimer);
    vibrateTimer = null;
  }

  if (canVibrate()) {
    navigator.vibrate(0);
  }

  if (resetContext) {
    activeEventType = null;
  }
}

export function isEmergencyAlarmActive(): boolean {
  return ringTimer !== null || vibrateTimer !== null;
}

export async function testEmergencyAlarm(eventType: 'PANIC' | 'HEALTH' = 'PANIC'): Promise<boolean> {
  return startEmergencyAlarm(eventType);
}

export function getActiveAlarmEventType(): string | null {
  return activeEventType;
}
