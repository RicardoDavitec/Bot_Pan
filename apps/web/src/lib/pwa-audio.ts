export type RecordAudioOptions = {
  seconds?: number;
  onTick?: (secondsLeft: number) => void;
  signal?: AbortSignal;
};

/**
 * Grava ~N segundos de áudio via MediaRecorder (F2.S106.P2; default 30 s).
 * Falha / permissão negada → null (disparo segue sem áudio).
 */
export async function recordBestEffortAudio(
  secondsOrOpts: number | RecordAudioOptions = 30,
): Promise<Blob | null> {
  const opts: RecordAudioOptions =
    typeof secondsOrOpts === 'number' ? { seconds: secondsOrOpts } : secondsOrOpts;
  const seconds = opts.seconds ?? 30;

  if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
    return null;
  }
  if (typeof MediaRecorder === 'undefined') {
    return null;
  }
  if (opts.signal?.aborted) {
    return null;
  }

  let stream: MediaStream | null = null;
  let tickTimer: ReturnType<typeof setInterval> | null = null;
  try {
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const mime = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
      ? 'audio/webm;codecs=opus'
      : MediaRecorder.isTypeSupported('audio/webm')
        ? 'audio/webm'
        : '';
    const recorder = mime ? new MediaRecorder(stream, { mimeType: mime }) : new MediaRecorder(stream);
    const chunks: BlobPart[] = [];
    recorder.ondataavailable = (ev) => {
      if (ev.data.size > 0) chunks.push(ev.data);
    };

    const stopped = new Promise<Blob>((resolve) => {
      recorder.onstop = () => {
        resolve(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }));
      };
    });

    let left = seconds;
    opts.onTick?.(left);
    tickTimer = setInterval(() => {
      left -= 1;
      if (left >= 0) opts.onTick?.(left);
    }, 1000);

    recorder.start(250);
    await new Promise<void>((resolve) => {
      const timer = setTimeout(() => resolve(), seconds * 1000);
      const onAbort = () => {
        clearTimeout(timer);
        resolve();
      };
      opts.signal?.addEventListener('abort', onAbort, { once: true });
    });
    if (recorder.state !== 'inactive') recorder.stop();
    const blob = await stopped;
    return blob.size > 0 ? blob : null;
  } catch {
    return null;
  } finally {
    if (tickTimer) clearInterval(tickTimer);
    stream?.getTracks().forEach((t) => t.stop());
  }
}
