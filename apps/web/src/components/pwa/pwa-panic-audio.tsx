import { useEffect, useRef, useState } from 'react';
import { useAuth } from '../../auth/auth-context';

/** Player autenticado do áudio do evento (mesmo padrão do painel live). */
export function PwaPanicAudio({ audioUrl }: { audioUrl?: string | null }) {
  const { apiClient } = useAuth();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const objectUrlRef = useRef<string | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    return () => {
      audioRef.current?.pause();
      audioRef.current = null;
      if (objectUrlRef.current) {
        URL.revokeObjectURL(objectUrlRef.current);
        objectUrlRef.current = null;
      }
    };
  }, []);

  const resolvedUrl = audioUrl?.trim();
  if (!resolvedUrl) {
    return <p className="muted">Sem áudio gravado neste evento.</p>;
  }
  const url: string = resolvedUrl;

  async function toggle() {
    setError(null);
    if (playing && audioRef.current) {
      audioRef.current.pause();
      setPlaying(false);
      return;
    }
    setBusy(true);
    try {
      if (!audioRef.current) {
        const path = url.startsWith('/') ? url : `/${url}`;
        const blob = await apiClient.requestBlob(path);
        const src = URL.createObjectURL(blob);
        objectUrlRef.current = src;
        const audio = new Audio(src);
        audio.onended = () => setPlaying(false);
        audio.onpause = () => setPlaying(false);
        audioRef.current = audio;
      }
      await audioRef.current.play();
      setPlaying(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao carregar o áudio');
      setPlaying(false);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="pwa-panic-audio">
      <button type="button" className="btn btn-ghost btn-sm" disabled={busy} onClick={() => void toggle()}>
        {busy ? 'Carregando áudio…' : playing ? 'Pausar áudio' : 'Ouvir áudio do socorro'}
      </button>
      {error && <p className="alert alert-error">{error}</p>}
    </div>
  );
}
