/** Alarme da PWA aberta. O iOS só deixa o áudio seguir depois de um toque na página. */

let audioCtx: AudioContext | null = null;
let stopCurrent: (() => void) | null = null;

function audioContext(): AudioContext | null {
  const Ctx =
    window.AudioContext ??
    (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;
  if (!audioCtx) audioCtx = new Ctx();
  return audioCtx;
}

export function unlockPwaAlarm(): void {
  const ctx = audioContext();
  if (!ctx) return;
  void ctx.resume();
}

export function stopPwaAlarm(): void {
  stopCurrent?.();
  stopCurrent = null;
}

export function isPwaAlarmPlaying(): boolean {
  return stopCurrent !== null;
}

/** Dois tons alternados, no máximo 45 s, até parar. */
export function startPwaAlarm(): boolean {
  const ctx = audioContext();
  if (!ctx) return false;
  void ctx.resume();
  stopPwaAlarm();

  const gain = ctx.createGain();
  gain.gain.value = 0.12;
  gain.connect(ctx.destination);

  const osc = ctx.createOscillator();
  osc.type = 'square';
  osc.frequency.value = 880;
  osc.connect(gain);
  osc.start();

  let high = true;
  const flip = window.setInterval(() => {
    high = !high;
    try {
      osc.frequency.setValueAtTime(high ? 880 : 520, ctx.currentTime);
    } catch {
      /* contexto fechado */
    }
  }, 280);

  const cap = window.setTimeout(() => stopPwaAlarm(), 45_000);

  stopCurrent = () => {
    window.clearInterval(flip);
    window.clearTimeout(cap);
    try {
      osc.stop();
    } catch {
      /* already stopped */
    }
    osc.disconnect();
    gain.disconnect();
    stopCurrent = null;
  };
  return ctx.state === 'running' || ctx.state === 'suspended';
}
