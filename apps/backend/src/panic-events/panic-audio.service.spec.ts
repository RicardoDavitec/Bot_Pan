import { NotFoundException } from '@nestjs/common';
import { mkdtempSync, rmSync, writeFileSync } from 'fs';
import { tmpdir } from 'os';
import { join } from 'path';
import { PanicAudioService } from './panic-audio.service';

type Ev = { id: string; userId: string; eventType: string; audioFilename: string | null };

function setup(opts: {
  ev?: Partial<Ev> | null;
  users?: Record<string, { role: string; accountStatus: string }>;
  links?: { userId: string; contactUserId: string; status: string }[];
  caregiverOf?: { healthUserId: string; caregiverUserId: string }[];
}) {
  const ev: Ev | null =
    opts.ev === null ? null : { id: 'ev', userId: 'tit', eventType: 'PANIC', audioFilename: 'panic-a.m4a', ...opts.ev };
  const audit = { create: jest.fn().mockResolvedValue({}) };
  const prisma = {
    panicEvent: { findUnique: jest.fn().mockResolvedValue(ev) },
    user: { findUnique: jest.fn(async ({ where }: { where: { id: string } }) => opts.users?.[where.id] ?? null) },
    emergencyContact: {
      findFirst: jest.fn(async ({ where }: { where: { userId: string; contactUserId: string; status: string } }) =>
        (opts.links ?? []).find(
          (l) => l.userId === where.userId && l.contactUserId === where.contactUserId && l.status === where.status,
        ) ?? null,
      ),
    },
    caregiverHealthUser: {
      findFirst: jest.fn(async ({ where }: { where: { healthUserId: string; caregiverProfile: { userId: string } } }) =>
        (opts.caregiverOf ?? []).find(
          (c) => c.healthUserId === where.healthUserId && c.caregiverUserId === where.caregiverProfile.userId,
        ) ?? null,
      ),
    },
  };
  return { service: new PanicAudioService(prisma as never, audit as never), audit };
}

describe('PanicAudioService (S1.P2 / SUG-002)', () => {
  let dir: string;
  const prevDir = process.env.PANIC_AUDIO_DIR;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'panic-audio-'));
    writeFileSync(join(dir, 'panic-a.m4a'), 'audio');
    process.env.PANIC_AUDIO_DIR = dir;
  });
  afterAll(() => {
    rmSync(dir, { recursive: true, force: true });
    if (prevDir === undefined) delete process.env.PANIC_AUDIO_DIR;
    else process.env.PANIC_AUDIO_DIR = prevDir;
  });

  async function opened(service: PanicAudioService, viewer: { id: string; typ?: string; scopes?: string[] }) {
    const r = await service.open(viewer, 'ev');
    await new Promise<void>((resolve, reject) => {
      r.stream.once('open', () => {
        r.stream.destroy();
        resolve();
      });
      r.stream.once('error', reject);
    });
    return r;
  }

  it('titular ouve o próprio áudio, com Content-Type e auditoria panic_audio_listened', async () => {
    const { service, audit } = setup({});
    const r = await opened(service, { id: 'tit' });
    expect(r.contentType).toBe('audio/mp4');
    expect(audit.create).toHaveBeenCalledWith(
      'tit',
      expect.objectContaining({ action: 'panic_audio_listened', metadata: expect.objectContaining({ as: 'TITULAR' }) }),
    );
  });

  it('contato ATIVO ouve; contato PENDENTE/ENCERRADO recebe 404', async () => {
    const users = { c1: { role: 'TITULAR', accountStatus: 'ACTIVE' } };
    await expect(
      opened(setup({ users, links: [{ userId: 'tit', contactUserId: 'c1', status: 'ATIVO' }] }).service, { id: 'c1' }),
    ).resolves.toBeDefined();
    for (const status of ['PENDENTE', 'ENCERRADO']) {
      const { service } = setup({ users, links: [{ userId: 'tit', contactUserId: 'c1', status }] });
      await expect(service.open({ id: 'c1' }, 'ev')).rejects.toBeInstanceOf(NotFoundException);
    }
  });

  it('staff ATIVO ouve; staff INACTIVE recebe 404', async () => {
    await expect(
      opened(setup({ users: { op: { role: 'OPERADOR', accountStatus: 'ACTIVE' } } }).service, { id: 'op' }),
    ).resolves.toBeDefined();
    const { service } = setup({ users: { op: { role: 'OPERADOR', accountStatus: 'INACTIVE' } } });
    await expect(service.open({ id: 'op' }, 'ev')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('cuidador vinculado: 404 em evento PANIC, 200 em evento HEALTH', async () => {
    const users = { cu: { role: 'CUIDADOR', accountStatus: 'ACTIVE' } };
    const caregiverOf = [{ healthUserId: 'tit', caregiverUserId: 'cu' }];
    await expect(setup({ users, caregiverOf }).service.open({ id: 'cu' }, 'ev')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(
      opened(setup({ users, caregiverOf, ev: { eventType: 'HEALTH' } }).service, { id: 'cu' }),
    ).resolves.toBeDefined();
  });

  it('SAMU M2M com events:read ouve e a auditoria fica no titular; sem escopo, 404', async () => {
    const { service, audit } = setup({});
    await opened(service, { id: 'samu-operacional', typ: 'service', scopes: ['events:read'] });
    expect(audit.create).toHaveBeenCalledWith(
      'tit',
      expect.objectContaining({ metadata: expect.objectContaining({ as: 'SAMU_M2M', clientId: 'samu-operacional' }) }),
    );
    await expect(
      setup({}).service.open({ id: 'x', typ: 'service', scopes: ['stations:read'] }, 'ev'),
    ).rejects.toBeInstanceOf(NotFoundException);
  });

  it('nome gravado com path traversal não sai do diretório (404)', async () => {
    const { service } = setup({ ev: { audioFilename: '../../etc/passwd' } });
    await expect(service.open({ id: 'tit' }, 'ev')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('evento sem áudio ou inexistente: 404', async () => {
    await expect(setup({ ev: { audioFilename: null } }).service.open({ id: 'tit' }, 'ev')).rejects.toBeInstanceOf(
      NotFoundException,
    );
    await expect(setup({ ev: null }).service.open({ id: 'tit' }, 'ev')).rejects.toBeInstanceOf(NotFoundException);
  });
});
