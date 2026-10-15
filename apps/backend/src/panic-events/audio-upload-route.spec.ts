import { RequestMethod } from '@nestjs/common';
import { METHOD_METADATA, PATH_METADATA } from '@nestjs/common/constants';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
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

  it('upload sem arquivo responde 400 sem tocar no evento', () => {
    const service = { updateAudio: jest.fn() };
    const controller = new PanicEventsController(service as never, {} as never, {} as never, {} as never);
    expect(() => controller.uploadAudio({ user: { id: 'ta' } }, 'ev', undefined)).toThrow('Arquivo de áudio obrigatório');
    expect(service.updateAudio).not.toHaveBeenCalled();
  });

  it('upload valido anexa ao evento do proprio titular', () => {
    const dir = mkdtempSync(join(tmpdir(), 'audio-'));
    const path = join(dir, 'a.m4a');
    writeFileSync(path, Buffer.concat([Buffer.from([0, 0, 0, 0x18]), Buffer.from('ftypM4A '), Buffer.alloc(64)]));
    const service = { updateAudio: jest.fn().mockResolvedValue({ id: 'ev' }) };
    const controller = new PanicEventsController(service as never, {} as never, {} as never, {} as never);
    void controller.uploadAudio({ user: { id: 'ta' } }, 'ev', { filename: 'a.m4a', mimetype: 'audio/mp4', path });
    expect(service.updateAudio).toHaveBeenCalledWith('ta', 'ev', 'a.m4a');
    rmSync(dir, { recursive: true, force: true });
  });
});
