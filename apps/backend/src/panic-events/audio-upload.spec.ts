import { UnsupportedMediaTypeException } from '@nestjs/common';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { hasAudioSignature, isAudioFile } from './audio-magic.util';
import {
  PANIC_AUDIO_MAX_BYTES,
  PANIC_AUDIO_MIME,
  panicAudioStorage,
  rejectUnsupportedAudio,
  skipUnsupportedAudio,
} from './audio-upload.config';

const m4a = Buffer.from([0, 0, 0, 0x18, ...Buffer.from('ftypM4A '), 0, 0, 0, 0]);
const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>');
const php = Buffer.from('<?php echo 1; ?>');

describe('S1.P4 (SUG-004) — upload de áudio', () => {
  it('assinatura binária: m4a/ogg/wav/mp3/webm aceitos; svg, php e html recusados', () => {
    expect(hasAudioSignature(m4a)).toBe(true);
    expect(hasAudioSignature(Buffer.from('OggS\0\0\0\0'))).toBe(true);
    expect(hasAudioSignature(Buffer.from('RIFF\0\0\0\0WAVE'))).toBe(true);
    expect(hasAudioSignature(Buffer.from('ID3\x04\0\0\0\0'))).toBe(true);
    expect(hasAudioSignature(Buffer.from([0xff, 0xfb, 0x90, 0x64]))).toBe(true);
    expect(hasAudioSignature(Buffer.from([0x1a, 0x45, 0xdf, 0xa3]))).toBe(true);
    expect(hasAudioSignature(svg)).toBe(false);
    expect(hasAudioSignature(php)).toBe(false);
    expect(hasAudioSignature(Buffer.from('<html></html>'))).toBe(false);
    expect(hasAudioSignature(Buffer.from('RIFF\0\0\0\0AVI '))).toBe(false);
  });

  it('isAudioFile lê o arquivo gravado; inexistente = false', () => {
    const dir = mkdtempSync(join(tmpdir(), 'audio-magic-'));
    try {
      writeFileSync(join(dir, 'a.m4a'), m4a);
      writeFileSync(join(dir, 'x.svg'), svg);
      expect(isAudioFile(join(dir, 'a.m4a'))).toBe(true);
      expect(isAudioFile(join(dir, 'x.svg'))).toBe(false);
      expect(isAudioFile(join(dir, 'nao-existe'))).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });

  it('MIME do APK (audio/m4a) está na lista; limite de 15 MB', () => {
    expect(PANIC_AUDIO_MIME['audio/m4a']).toBe('.m4a');
    expect(PANIC_AUDIO_MAX_BYTES).toBe(15 * 1024 * 1024);
  });

  it('PATCH: MIME fora da lista responde 415; POST: só descarta o arquivo', () => {
    const patch = jest.fn();
    rejectUnsupportedAudio({}, { mimetype: 'image/svg+xml' }, patch);
    expect(patch.mock.calls[0][0]).toBeInstanceOf(UnsupportedMediaTypeException);
    expect(patch.mock.calls[0][1]).toBe(false);

    const post = jest.fn();
    skipUnsupportedAudio({}, { mimetype: 'application/x-php' }, post);
    expect(post).toHaveBeenCalledWith(null, false);

    const ok = jest.fn();
    rejectUnsupportedAudio({}, { mimetype: 'audio/m4a' }, ok);
    expect(ok).toHaveBeenCalledWith(null, true);
  });

  it('nome em disco é panic-<uuid>.<ext do MIME>, sem herdar o nome original', (done) => {
    const getFilename = (panicAudioStorage as unknown as {
      getFilename: (req: unknown, file: unknown, cb: (e: Error | null, name: string) => void) => void;
    }).getFilename;
    getFilename({}, { originalname: '../../evil.php', mimetype: 'audio/m4a' }, (err, name) => {
      expect(err).toBeNull();
      expect(name).toMatch(/^panic-[0-9a-f-]{36}\.m4a$/);
      done();
    });
  });
});
