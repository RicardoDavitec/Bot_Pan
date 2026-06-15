import { existsSync, mkdirSync } from 'fs';
import { join } from 'path';
import { diskStorage } from 'multer';
import type { Request } from 'express';

/** Limite unificado: APK ~65 MB hoje, margem para crescimento (AAB/IPA). */
export const RELEASE_MAX_FILE_SIZE = 512 * 1024 * 1024;

export const RELEASES_DIR = join(process.cwd(), 'releases');
export const RELEASE_UPLOAD_TMP_DIR = join(RELEASES_DIR, '_tmp');

export function ensureReleaseUploadTmpDir() {
  mkdirSync(RELEASE_UPLOAD_TMP_DIR, { recursive: true });
  return RELEASE_UPLOAD_TMP_DIR;
}

export const releaseUploadMulterOptions = {
  storage: diskStorage({
    destination: (
      _req: Request,
      _file: Express.Multer.File,
      cb: (error: Error | null, destination: string) => void,
    ) => {
      cb(null, ensureReleaseUploadTmpDir());
    },
    filename: (
      _req: Request,
      file: Express.Multer.File,
      cb: (error: Error | null, filename: string) => void,
    ) => {
      const safe = file.originalname.replace(/[^a-zA-Z0-9._-]/g, '_');
      cb(null, `${Date.now()}_${safe}`);
    },
  }),
  limits: { fileSize: RELEASE_MAX_FILE_SIZE },
};
