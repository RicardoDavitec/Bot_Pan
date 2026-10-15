import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { PanicEventsController } from './panic-events.controller';

describe('S4.P5 — criacao do alerta separada do upload de audio (SUG-019)', () => {
  const proto = PanicEventsController.prototype as unknown as Record<string, object>;
  const route = (name: string) => ({
    path: Reflect.getMetadata(PATH_METADATA, proto[name]) as string,
    method: Reflect.getMetadata(METHOD_METADATA, proto[name]) as RequestMethod,
  });

  it('POST /panic-events/:id/audio e o upload canonico', () => {
    expect(route('uploadAudio')).toEqual({ path: ':id/audio', method: RequestMethod.POST });
  });

  it('PATCH :id/audio segue como alias para o APK instalado', () => {
    expect(route('updateAudio')).toEqual({ path: ':id/audio', method: RequestMethod.PATCH });
  });

  const audioFile = () => {
    const dir = mkdtempSync(join(tmpdir(), 'audio-'));
    const path = join(dir, 'a.m4a');
    writeFileSync(path, Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypM4A '), Buffer.alloc(64)]));
    return { dir, path, file: { filename: 'a.m4a', mimetype: 'audio/mp4', path } };
  };

  it('upload sem arquivo responde 400 sem tocar no evento', async () => {
    const service = { updateAudio: jest.fn(), hasAudioConsent: jest.fn().mockResolvedValue(true) };
    const controller = new PanicEventsController(service as never, {} as never, {} as never, {} as never);
    await expect(controller.uploadAudio({ user: { id: 'ta' } }, 'ev', undefined)).rejects.toThrow('Arquivo de áudio obrigatório');
    expect(service.updateAudio).not.toHaveBeenCalled();
  });

  it('upload valido com consentimento anexa ao evento do proprio titular', async () => {
    const { dir, file } = audioFile();
    const service = { updateAudio: jest.fn().mockResolvedValue({ id: 'ev' }), hasAudioConsent: jest.fn().mockResolvedValue(true) };
    const controller = new PanicEventsController(service as never, {} as never, {} as never, {} as never);
    await controller.uploadAudio({ user: { id: 'ta' } }, 'ev', file);
    expect(service.updateAudio).toHaveBeenCalledWith('ta', 'ev', 'a.m4a');
    rmSync(dir, { recursive: true, force: true });
  });

  it('RN-014 (S4.P8): sem consentimento de audio responde 403 e apaga o arquivo', async () => {
    const { dir, path, file } = audioFile();
    const service = { updateAudio: jest.fn(), hasAudioConsent: jest.fn().mockResolvedValue(false) };
    const controller = new PanicEventsController(service as never, {} as never, {} as never, {} as never);
    await expect(controller.uploadAudio({ user: { id: 'ta' } }, 'ev', file)).rejects.toThrow('Consentimento de gravação de áudio não concedido');
    expect(service.updateAudio).not.toHaveBeenCalled();
    expect(existsSync(path)).toBe(false);
    rmSync(dir, { recursive: true, force: true });
  });

  it('RN-014: alerta multipart sem consentimento e criado sem audio (nunca recusa socorro)', async () => {
    const { dir, path, file } = audioFile();
    const service = { create: jest.fn().mockResolvedValue({ id: 'ev' }), hasAudioConsent: jest.fn().mockResolvedValue(false) };
    const controller = new PanicEventsController(service as never, {} as never, {} as never, {} as never);
    await controller.create({ user: { id: 'ta' } }, { latitude: 0, longitude: 0, accuracyM: 1 } as never, file);
    expect(service.create).toHaveBeenCalledWith('ta', expect.anything(), undefined);
    expect(existsSync(path)).toBe(false);
    rmSync(dir, { recursive: true, force: true });
  });
});
