import { existsSync, mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { AudioRetentionWorkerService, audioRetentionDays } from './audio-retention.worker';

describe('AudioRetentionWorkerService (S1.P5 / SUG-014)', () => {
  const prev = { dir: process.env.PANIC_AUDIO_DIR, days: process.env.AUDIO_RETENTION_DAYS };
  let dir: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'audio-ret-'));
    process.env.PANIC_AUDIO_DIR = dir;
  });
  afterEach(() => {
    rmSync(dir, { recursive: true, force: true });
    if (prev.dir === undefined) delete process.env.PANIC_AUDIO_DIR;
    else process.env.PANIC_AUDIO_DIR = prev.dir;
    if (prev.days === undefined) delete process.env.AUDIO_RETENTION_DAYS;
    else process.env.AUDIO_RETENTION_DAYS = prev.days;
  });

  it('retenção padrão 365 dias; valor inválido cai no padrão', () => {
    delete process.env.AUDIO_RETENTION_DAYS;
    expect(audioRetentionDays()).toBe(365);
    process.env.AUDIO_RETENTION_DAYS = '0';
    expect(audioRetentionDays()).toBe(365);
    process.env.AUDIO_RETENTION_DAYS = '30';
    expect(audioRetentionDays()).toBe(30);
  });

  it('expurga arquivo e referência dos vencidos e audita no titular; arquivo ausente não trava', async () => {
    process.env.AUDIO_RETENTION_DAYS = '30';
    writeFileSync(join(dir, 'panic-old.m4a'), 'x');
    const prisma = {
      panicEvent: {
        findMany: jest.fn().mockResolvedValue([
          { id: 'e1', userId: 'u1', audioFilename: 'panic-old.m4a' },
          { id: 'e2', userId: 'u2', audioFilename: 'panic-sumiu.m4a' },
        ]),
        update: jest.fn().mockResolvedValue({}),
      },
    };
    const audit = { create: jest.fn().mockResolvedValue({}) };
    const worker = new AudioRetentionWorkerService(prisma as never, audit as never);
    const now = new Date('2026-10-14T12:00:00Z');

    await expect(worker.purgeExpired(now)).resolves.toBe(2);
    expect(prisma.panicEvent.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { createdAt: { lt: new Date('2026-09-14T12:00:00Z') }, audioFilename: { not: null } },
      }),
    );
    expect(existsSync(join(dir, 'panic-old.m4a'))).toBe(false);
    expect(prisma.panicEvent.update).toHaveBeenCalledWith({
      where: { id: 'e1' },
      data: { audioFilename: null, audioUrl: null },
    });
    expect(audit.create).toHaveBeenCalledWith('u1', expect.objectContaining({ action: 'panic_audio_purged' }));
  });

  it('não sobe o timer em NODE_ENV=test', () => {
    const prevEnv = process.env.NODE_ENV;
    process.env.NODE_ENV = 'test';
    const worker = new AudioRetentionWorkerService({} as never, {} as never);
    worker.onModuleInit();
    expect((worker as unknown as { timer: unknown }).timer).toBeNull();
    process.env.NODE_ENV = prevEnv;
  });
});
