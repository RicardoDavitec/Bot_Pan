import { BadRequestException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { readFileSync } from 'fs';
import { join } from 'path';
import { PanicEventsService } from './panic-events.service';

type Link = { userId: string; contactUserId: string; status: 'PENDENTE' | 'ATIVO' | 'ENCERRADO' };

function matchesLink(link: Link, where: Partial<Link>): boolean {
  return (Object.keys(where) as Array<keyof Link>).every((key) => where[key] === undefined || link[key] === where[key]);
}

function buildService(users: Record<string, { role: string; service: string | null }>, links: Link[]) {
  const sms = { sendSms: jest.fn() };
  const prisma = {
    user: {
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => users[where.id] ?? null),
    },
    emergencyContact: {
      findFirst: jest.fn(async ({ where }: { where: Partial<Link> }) => links.find((l) => matchesLink(l, where)) ?? null),
      findMany: jest.fn(async ({ where }: { where: Partial<Link> }) => links.filter((l) => matchesLink(l, where))),
    },
    panicEvent: {
      findUnique: jest.fn().mockResolvedValue({ id: 'ev', userId: 'tb', eventType: 'PANIC' }),
    },
    caregiverHealthUser: { findFirst: jest.fn().mockResolvedValue(null) },
  };
  const service = new PanicEventsService(prisma as never, {} as never, sms as never, {} as never, {} as never);
  return { service, prisma, sms };
}

const FUTURE_DTO = { capturedAt: new Date(Date.now() + 10 * 60_000).toISOString() } as never;

describe('PF1.P3 — pânico bloqueado só por perfil', () => {
  const users = {
    ta: { role: 'TITULAR', service: 'PANIC' },
    tb: { role: 'TITULAR', service: 'BOTH' },
    contato: { role: 'CONTATO', service: null },
    cuidador: { role: 'CUIDADOR', service: null },
    operador: { role: 'OPERADOR', service: 'PANIC' },
    master: { role: 'ADMIN_MASTER', service: null },
  };

  it('titular A que é contato ativo do titular B aciona pânico (passa do bloqueio de perfil)', async () => {
    const { service, prisma } = buildService(users, [{ userId: 'tb', contactUserId: 'ta', status: 'ATIVO' }]);
    // capturedAt no futuro: a primeira validação depois do bloqueio de perfil recusa com 400.
    await expect(service.create('ta', FUTURE_DTO)).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.emergencyContact.findFirst).not.toHaveBeenCalled();
    expect(prisma.emergencyContact.findMany).not.toHaveBeenCalled();
  });

  it.each(['contato', 'cuidador', 'operador', 'master'])('%s não aciona pânico próprio', async (userId) => {
    const { service } = buildService(users, []);
    await expect(service.create(userId, FUTURE_DTO)).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('PF1.P4 — notificações só para vínculos ativos', () => {
  const users = { tb: { role: 'TITULAR', service: 'PANIC' }, ta: { role: 'TITULAR', service: 'PANIC' } };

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
