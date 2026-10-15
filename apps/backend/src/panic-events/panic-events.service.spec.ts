import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PanicEventsService } from './panic-events.service';

type Link = { userId: string; contactUserId: string; status: 'PENDENTE' | 'ATIVO' | 'ENCERRADO' };

function matchesLink(link: Link, where: Partial<Link>): boolean {
  return (Object.keys(where) as Array<keyof Link>).every((key) => where[key] === undefined || link[key] === where[key]);
}

function buildService(users: Record<string, { role: string; service: string | null; accountStatus?: string }>, links: Link[]) {
  const sms = { sendSms: jest.fn() };
  const prisma = {
    user: {
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => users[where.id] ?? null),
    },
    emergencyContact: {
      findFirst: jest.fn(async ({ where }: { where: Partial<Link> }) => {
        const link = links.find((l) => matchesLink(l, where));
        return link ? { ...link, createdAt: new Date(0), acceptedAt: null } : null;
      }),
      findMany: jest.fn(async ({ where }: { where: Partial<Link> }) => links.filter((l) => matchesLink(l, where))),
    },
    panicEvent: {
      findUnique: jest.fn().mockResolvedValue({ id: 'ev', userId: 'tb', eventType: 'PANIC', createdAt: new Date() }),
    },
    caregiverHealthUser: { findFirst: jest.fn().mockResolvedValue(null) },
    // Sentinela: passou do bloqueio de perfil e chegou ao contexto do aparelho.
    device: { findFirst: jest.fn().mockRejectedValue(new Error('PASSOU_DO_PERFIL')) },
  };
  const service = new PanicEventsService(prisma as never, {} as never, sms as never, {} as never, {} as never);
  return { service, prisma, sms };
}

const DTO = { capturedAt: new Date().toISOString() } as never;

describe('PF1.P3 — pânico bloqueado só por perfil', () => {
  const users = {
    ta: { role: 'TITULAR', service: 'PANIC', accountStatus: 'ACTIVE' },
    tb: { role: 'TITULAR', service: 'BOTH', accountStatus: 'ACTIVE' },
    contato: { role: 'CONTATO', service: null },
    cuidador: { role: 'CUIDADOR', service: null },
    operador: { role: 'OPERADOR', service: 'PANIC' },
    master: { role: 'ADMIN_MASTER', service: null },
  };

  it('titular A que é contato ativo do titular B aciona pânico (passa do bloqueio de perfil)', async () => {
    const { service, prisma } = buildService(users, [{ userId: 'tb', contactUserId: 'ta', status: 'ATIVO' }]);
    await expect(service.create('ta', DTO)).rejects.toThrow('PASSOU_DO_PERFIL');
    expect(prisma.emergencyContact.findFirst).not.toHaveBeenCalled();
    expect(prisma.emergencyContact.findMany).not.toHaveBeenCalled();
  });

  it.each(['contato', 'cuidador', 'operador', 'master'])('%s não aciona pânico próprio', async (userId) => {
    const { service } = buildService(users, []);
    await expect(service.create(userId, DTO)).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('S1.P6 — titular fora de ACTIVE não aciona (SUG-029)', () => {
  it('PENDING recebe 403 com orientação 190/192', async () => {
    const { service } = buildService({ tp: { role: 'TITULAR', service: 'PANIC', accountStatus: 'PENDING' } }, []);
    await expect(service.create('tp', DTO)).rejects.toThrow(/190.*192/);
  });

  it.each(['REJECTED', 'INACTIVE'])('%s recebe 403', async (accountStatus) => {
    const { service } = buildService({ tx: { role: 'TITULAR', service: 'PANIC', accountStatus } }, []);
    await expect(service.create('tx', DTO)).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('PF1.P4 — notificações só para vínculos ativos', () => {
  const users = { tb: { role: 'TITULAR', service: 'PANIC', accountStatus: 'ACTIVE' }, ta: { role: 'TITULAR', service: 'PANIC', accountStatus: 'ACTIVE' } };

  it.each(['PENDENTE', 'ENCERRADO'] as const)('vínculo %s não recebe push/SMS do evento', async (status) => {
    const { service, prisma, sms } = buildService(users, [{ userId: 'tb', contactUserId: 'ta', status }]);
    await (service as unknown as { notifyEmergencyContacts: (o: string, e: unknown) => Promise<void> })
      .notifyEmergencyContacts('tb', { id: 'ev', eventType: 'PANIC' });
    expect(prisma.emergencyContact.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { userId: 'tb', status: 'ATIVO' } }),
    );
    expect(sms.sendSms).not.toHaveBeenCalled();
  });

  it.each(['PENDENTE', 'ENCERRADO'] as const)('vínculo %s não abre o alerta recebido', async (status) => {
    const { service } = buildService(users, [{ userId: 'tb', contactUserId: 'ta', status }]);
    await expect(service.findReceivedOne('ta', 'ev')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('vínculo ATIVO abre o alerta recebido', async () => {
    const { service } = buildService(users, [{ userId: 'tb', contactUserId: 'ta', status: 'ATIVO' }]);
    await expect(service.findReceivedOne('ta', 'ev')).resolves.toMatchObject({ id: 'ev' });
  });

  it('push, SMS, voz, sala e lembretes filtram status ATIVO em toda consulta de vínculo', () => {
    const files = [
      'panic-events/panic-events.service.ts',
      'panic-events/panic-event-room.service.ts',
      'notifications/panic-escalation.worker.ts',
      'notifications/panic-push-reminder.worker.ts',
    ];
    for (const file of files) {
      const source = readFileSync(join(__dirname, '..', file), 'utf8');
      const calls = source.split('emergencyContact.').slice(1);
      expect(calls.length).toBeGreaterThan(0);
      for (const call of calls) {
        const where = call.slice(0, call.indexOf('select') > 0 ? call.indexOf('select') : 300);
        expect({ file, where: where.includes("status: 'ATIVO'") }).toEqual({ file, where: true });
      }
    }
  });
});

describe('S1.P1 — relógio do aparelho nunca recusa socorro', () => {
  function buildCreateService() {
    const created: Record<string, unknown>[] = [];
    const audit = { create: jest.fn().mockResolvedValue({}) };
    const prisma = {
      user: { findUnique: jest.fn().mockResolvedValue({ role: 'TITULAR', service: 'PANIC', accountStatus: 'ACTIVE' }) },
      device: { findFirst: jest.fn().mockResolvedValue(null) },
      emergencyContact: { findMany: jest.fn().mockResolvedValue([]) },
      panicEvent: {
        count: jest.fn().mockResolvedValue(0),
        findUnique: jest.fn().mockResolvedValue(null),
        findFirst: jest.fn().mockResolvedValue({ id: 'ev', userId: 'ta', status: 'OPEN' }),
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          created.push(data);
          return { id: 'ev', status: 'OPEN', eventType: 'PANIC', ...data };
        }),
        update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          created.push(data);
          return { id: 'ev', status: 'OPEN', eventType: 'PANIC', ...data };
        }),
      },
      $queryRaw: jest.fn().mockResolvedValue([{ seq: 1 }]),
      $executeRaw: jest.fn().mockResolvedValue(1),
    };
    const room = { seed: jest.fn().mockResolvedValue(undefined) };
    const service = new PanicEventsService(prisma as never, audit as never, { sendSms: jest.fn() } as never, {} as never, room as never);
    return { service, prisma, audit, created };
  }
  const base = { latitude: -20.5, longitude: -47.4, accuracyM: 10 };

  it('aparelho +10 min: cria o evento, grava horário do servidor e audita clock_skew_detected', async () => {
    const { service, audit, created } = buildCreateService();
    const before = Date.now();
    await service.create('ta', { ...base, capturedAt: new Date(Date.now() + 10 * 60_000).toISOString() } as never);
    const data = created[0];
    expect((data.capturedAt as Date).getTime()).toBeLessThanOrEqual(Date.now());
    expect((data.capturedAt as Date).getTime()).toBeGreaterThanOrEqual(before);
    expect(data.clockSkewS).toBeGreaterThanOrEqual(599);
    expect(audit.create).toHaveBeenCalledWith('ta', expect.objectContaining({ action: 'clock_skew_detected' }));
  });

  it('capturedAt ilegível: cria com o horário do servidor', async () => {
    const { service, created } = buildCreateService();
    await service.create('ta', { ...base, capturedAt: 'abc' } as never);
    expect(created[0].capturedAtDeviceRaw).toBeNull();
    expect(created[0].clockSkewS).toBe(0);
  });

  it('subevento com relógio adiantado atualiza o rastro (não recusa)', async () => {
    const { service, created } = buildCreateService();
    await service.createSubEvent('ta', 'ev', { ...base, capturedAt: new Date(Date.now() + 3_600_000).toISOString() } as never);
    expect(created[0].clockSkewS).toBeGreaterThanOrEqual(3599);
    expect((created[0].capturedAt as Date).getTime()).toBeLessThanOrEqual(Date.now());
  });
});

describe('S2.P4 — origem do acionamento imutavel (SUG-031)', () => {
  function build() {
    const writes: Record<string, unknown>[] = [];
    const prisma = {
      panicEvent: {
        findFirst: jest.fn().mockResolvedValue({ id: 'ev', userId: 'ta', status: 'OPEN' }),
        update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          writes.push(data);
          return { id: 'ev', status: 'OPEN', eventType: 'PANIC', ...data };
        }),
      },
      $executeRaw: jest.fn().mockResolvedValue(1),
    };
    const service = new PanicEventsService(prisma as never, { create: jest.fn() } as never, {} as never, {} as never, {} as never);
    return { service, prisma, writes };
  }

  const dto = {
    latitude: -20.6,
    longitude: -47.4,
    accuracyM: 8,
    capturedAt: new Date().toISOString(),
    addressStreet: 'Rua Nova',
  };

  it('subevento atualiza so a posicao corrente; trigger* intocados', async () => {
    const { service, writes } = build();
    await service.createSubEvent('ta', 'ev', dto as never);
    expect(writes[0]).toMatchObject({ latitude: -20.6, addressStreet: 'Rua Nova' });
    for (const key of Object.keys(writes[0])) expect(key.startsWith('trigger')).toBe(false);
  });

  it('rastro anexado no jsonb (nunca `{ push }` gravado como objeto)', async () => {
    const { service, prisma, writes } = build();
    await service.createSubEvent('ta', 'ev', dto as never);
    expect(writes[0]).not.toHaveProperty('locationTrail');
    expect(prisma.$executeRaw).toHaveBeenCalledTimes(1);
    const sql = (prisma.$executeRaw.mock.calls[0][0] as string[]).join('?');
    expect(sql).toContain('||');
  });
});
