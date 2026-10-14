import { closeSync, openSync, readSync } from 'fs';

/** S1.P4 (SUG-004): confere a assinatura binária; o MIME declarado pelo cliente não é confiável. */
export function hasAudioSignature(buf: Buffer): boolean {
  if (buf.length < 4) return false;
  if (buf.length >= 8 && buf.toString('ascii', 4, 8) === 'ftyp') return true; // MP4/M4A/3GP
  const head4 = buf.toString('ascii', 0, 4);
  if (head4 === 'OggS') return true; // OGG
  if (head4 === 'RIFF' && buf.length >= 12 && buf.toString('ascii', 8, 12) === 'WAVE') return true; // WAV
  if (buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3) return true; // WebM/Matroska
  if (buf.toString('ascii', 0, 3) === 'ID3') return true; // MP3 com tag
  if (buf[0] === 0xff && (buf[1] & 0xe0) === 0xe0) return true; // frame MP3 / AAC ADTS
  return false;
}

export function isAudioFile(path: string): boolean {
  let fd: number | null = null;
  try {
    fd = openSync(path, 'r');
    const buf = Buffer.alloc(12);
    const read = readSync(fd, buf, 0, 12, 0);
    return hasAudioSignature(buf.subarray(0, read));
  } catch {
    return false;
  } finally {
    if (fd !== null) closeSync(fd);
  }
}
