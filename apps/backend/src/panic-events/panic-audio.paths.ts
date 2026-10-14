import { join } from 'path';

/** Diretório dos áudios de emergência; fora de qualquer servir estático (S1.P2 / SUG-002). */
export function panicAudioDir(): string {
  return process.env.PANIC_AUDIO_DIR?.trim() || join(process.cwd(), 'uploads', 'panic-audio');
}

/** Caminho da API que transmite o áudio com verificação de vínculo. Sem host (S1.P3). */
export function panicAudioApiPath(eventId: string): string {
  return `/panic-events/${eventId}/audio`;
}
