import { UnsupportedMediaTypeException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { mkdirSync } from 'fs';
import { diskStorage } from 'multer';
import { panicAudioDir } from './panic-audio.paths';

/** S1.P4 (SUG-004): extensão vem do MIME permitido, nunca do nome enviado pelo cliente. */
export const PANIC_AUDIO_MIME: Record<string, string> = {
  'audio/mp4': '.m4a',
  'audio/m4a': '.m4a',
  'audio/x-m4a': '.m4a',
  'audio/aac': '.aac',
  'audio/3gpp': '.3gp',
  'audio/mpeg': '.mp3',
  'audio/ogg': '.ogg',
  'audio/wav': '.wav',
  'audio/x-wav': '.wav',
  'audio/webm': '.webm',
};

export const PANIC_AUDIO_MAX_BYTES = 15 * 1024 * 1024;

type UploadedAudio = { mimetype?: string };
type FilterCallback = (error: Error | null, accept: boolean) => void;

export const panicAudioStorage = diskStorage({
  destination: (_req, _file, cb) => {
    const dir = panicAudioDir();
    mkdirSync(dir, { recursive: true });
    cb(null, dir);
  },
  filename: (_req, file, cb) => {
    cb(null, `panic-${randomUUID()}${PANIC_AUDIO_MIME[file.mimetype] ?? '.bin'}`);
  },
});

export function unsupportedAudio(mimetype?: string) {
  return new UnsupportedMediaTypeException(
    `Formato nao suportado: ${mimetype ?? 'desconhecido'}. Aceitos: ${Object.keys(PANIC_AUDIO_MIME).join(', ')}`,
  );
}

/** PATCH /:id/audio: MIME fora da lista responde 415. */
export function rejectUnsupportedAudio(_req: unknown, file: UploadedAudio, cb: FilterCallback) {
  if (!file.mimetype || !PANIC_AUDIO_MIME[file.mimetype]) return cb(unsupportedAudio(file.mimetype), false);
  cb(null, true);
}

/** POST de acionamento: MIME fora da lista só descarta o áudio; o socorro nunca é recusado. */
export function skipUnsupportedAudio(_req: unknown, file: UploadedAudio, cb: FilterCallback) {
  cb(null, !!file.mimetype && !!PANIC_AUDIO_MIME[file.mimetype]);
}
