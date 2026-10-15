import { ForbiddenException } from '@nestjs/common';
import { PanicEventsService } from './panic-events.service';

type Healthy = { role: string; service: string | null; accountStatus: string };

function build(opts: { actor: Healthy; link?: { healthUser: Healthy } | null }) {
  const created: Record<string, unknown>[] = [];
  const audit = { create: jest.fn().mockResolvedValue({}) };
  const prisma = {
    user: { findUnique: jest.fn().mockResolvedValue(opts.actor) },
    caregiverHealthUser: { findFirst: jest.fn().mockResolvedValue(opts.link ?? null) },
    device: { findFirst: jest.fn().mockResolvedValue({ id: 'dev-cuidador', healthModeEnabled: true, healthRiskProfile: 'HIGH' }) },
    emergencyContact: { findMany: jest.fn().mockResolvedValue([]) },
    panicEvent: {
      count: jest.fn().mockResolvedValue(0),
      findUnique: jest.fn().mockResolvedValue(null),
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        created.push(data);
        return { id: 'ev', status: 'OPEN', ...data };
      }),
    },
    $queryRaw: jest.fn().mockResolvedValue([{ seq: 1 }]),
    $executeRaw: jest.fn().mockResolvedValue(1),
  };
  const room = { seed: jest.fn().mockResolvedValue(undefined) };
  const service = new PanicEventsService(prisma as never, audit as never, { sendSms: jest.fn() } as never, {} as never, room as never);
  return { service, prisma, created, audit };
}

const DTO = { latitude: -20.5, longitude: -47.4, accuracyM: 8, capturedAt: new Date().toISOString() };
const CUIDADOR: Healthy = { role: 'CUIDADOR', service: null, accountStatus: 'ACTIVE' };

describe('S4.P6 — cuidador aciona em nome do titular (SUG-018, decisao PO 15/10)', () => {
  it('cuidador vinculado aciona PANICO para titular BOTH: evento do titular, quem apertou registrado', async () => {
    const { service, created, audit } = build({
      actor: CUIDADOR,
      link: { healthUser: { role: 'TITULAR', service: 'BOTH', accountStatus: 'ACTIVE' } },
    });
    await service.create('cuid', { ...DTO, eventType: 'PANIC', onBehalfOfUserId: 'tit' } as never);
    expect(created[0]).toMatchObject({
      userId: 'tit',
      triggeredByUserId: 'cuid',
      triggeredByRole: 'CUIDADOR',
      eventType: 'PANIC',
      triggerMode: 'DEFAULT',
    });
    expect(audit.create).toHaveBeenCalledWith('cuid', expect.objectContaining({ action: 'panic_event_created' }));
  });

  it('titular so HEALTH: pedido de PANICO vira SAUDE; perfil do aparelho do cuidador nao contamina', async () => {
    const { service, created } = build({
      actor: CUIDADOR,
      link: { healthUser: { role: 'TITULAR', service: 'HEALTH', accountStatus: 'ACTIVE' } },
    });
    await service.create('cuid', { ...DTO, eventType: 'PANIC', onBehalfOfUserId: 'tit' } as never);
    expect(created[0]).toMatchObject({ userId: 'tit', eventType: 'HEALTH', healthRiskProfile: null });
  });

  it('acionamento por cuidador nunca sai camuflado', async () => {
    const { service, created } = build({
      actor: CUIDADOR,
      link: { healthUser: { role: 'TITULAR', service: 'BOTH', accountStatus: 'ACTIVE' } },
    });
    await service.create('cuid', { ...DTO, eventType: 'PANIC', triggerMode: 'CAMOUFLAGE', onBehalfOfUserId: 'tit' } as never);
    expect(created[0].triggerMode).toBe('DEFAULT');
  });

  it('cuidador sem vinculo com o titular: 403', async () => {
    const { service } = build({ actor: CUIDADOR, link: null });
    await expect(service.create('cuid', { ...DTO, onBehalfOfUserId: 'outro' } as never)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('titular vinculado inativo: 403', async () => {
    const { service } = build({
      actor: CUIDADOR,
      link: { healthUser: { role: 'TITULAR', service: 'HEALTH', accountStatus: 'INACTIVE' } },
    });
    await expect(service.create('cuid', { ...DTO, onBehalfOfUserId: 'tit' } as never)).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('contato ou operador nao aciona em nome de ninguem', async () => {
    for (const role of ['CONTATO', 'OPERADOR', 'TITULAR']) {
      const { service } = build({
        actor: { role, service: role === 'TITULAR' ? 'PANIC' : null, accountStatus: 'ACTIVE' },
        link: { healthUser: { role: 'TITULAR', service: 'BOTH', accountStatus: 'ACTIVE' } },
      });
      await expect(service.create('x', { ...DTO, onBehalfOfUserId: 'tit' } as never)).rejects.toBeInstanceOf(ForbiddenException);
    }
  });

  it('titular acionando o proprio alerta grava triggeredBy = ele mesmo', async () => {
    const { service, created } = build({ actor: { role: 'TITULAR', service: 'PANIC', accountStatus: 'ACTIVE' } });
    await service.create('tit', DTO as never);
    expect(created[0]).toMatchObject({ userId: 'tit', triggeredByUserId: 'tit', triggeredByRole: 'TITULAR' });
  });
});
