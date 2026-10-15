import { PanicEventsService } from './panic-events.service';

type Ev = { id: string; userId: string; status: string; eventType: string; acknowledgedById: string | null };

function build(ev: Ev, otherAcks = 0) {
  const updates: Array<Record<string, unknown>> = [];
  const escalations: Array<Record<string, unknown>> = [];
  const audit = { create: jest.fn().mockResolvedValue({}) };
  const prisma = {
    panicEvent: {
      findUnique: jest.fn().mockResolvedValue({
        ...ev,
        createdAt: new Date(Date.now() - 30_000),
        triggerMode: 'DEFAULT',
        firstViewedAt: null,
        firstViewedById: null,
      }),
      update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        updates.push(data);
        return { ...ev, ...data };
      }),
    },
    emergencyContact: {
      findFirst: jest.fn().mockResolvedValue({ id: 'link', displayName: null, contactUser: { name: 'Irma' } }),
    },
    panicEventReadReceipt: { upsert: jest.fn().mockResolvedValue({ id: 'rr' }) },
    panicNotificationLog: { create: jest.fn().mockResolvedValue({}) },
    panicEventAcknowledge: {
      upsert: jest.fn(async ({ create }: { create: Record<string, unknown> }) => ({ id: 'ack', ...create })),
      count: jest.fn().mockResolvedValue(otherAcks),
    },
    panicEscalationLog: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        escalations.push(data);
        return data;
      }),
    },
    deviceToken: { findMany: jest.fn().mockResolvedValue([]) },
  };
  const service = new PanicEventsService(prisma as never, audit as never, {} as never, {} as never, {} as never);
  return { service, prisma, audit, updates, escalations };
}

const base: Ev = { id: 'ev1', userId: 'titular', status: 'OPEN', eventType: 'PANIC', acknowledgedById: null };

describe('S2.P1 — visualizar != reconhecer (SUG-025)', () => {
  it('abrir a tela não altera status; grava firstViewedAt', async () => {
    const { service, updates } = build(base);
    await service.markAsRead('irma', 'ev1');
    expect(updates).toHaveLength(1);
    expect(updates[0]).not.toHaveProperty('status');
    expect(updates[0].firstViewedAt).toBeInstanceOf(Date);
    expect(updates[0].firstViewedById).toBe('irma');
  });

  it('"Estou indo" reconhece, guarda quem reconheceu e audita', async () => {
    const { service, updates, audit } = build(base);
    const res = await service.acknowledgeAlert('irma', 'ev1', 'ACKNOWLEDGED');
    expect(updates[0]).toMatchObject({ status: 'ACKNOWLEDGED', acknowledgedById: 'irma' });
    expect(res.responseTimeS).toBeGreaterThanOrEqual(29);
    expect(audit.create).toHaveBeenCalledWith(
      'irma',
      expect.objectContaining({ action: 'panic_event_acknowledged_by_contact' }),
    );
  });

  it('único contato recusa após reconhecer: volta a OPEN e escala ao operador', async () => {
    const { service, updates, escalations, audit } = build({ ...base, status: 'ACKNOWLEDGED', acknowledgedById: 'irma' });
    await service.acknowledgeAlert('irma', 'ev1', 'REJECTED');
    expect(updates[0]).toEqual({ status: 'OPEN', acknowledgedAt: null, acknowledgedById: null });
    expect(escalations[0]).toMatchObject({ stage: 'ALL_CONTACTS_REJECTED', status: 'READY_FOR_FALLBACK' });
    expect(audit.create).toHaveBeenCalledWith(
      'irma',
      expect.objectContaining({
        action: 'panic_event_rejected_by_contact',
        metadata: expect.objectContaining({ escalated: true }),
      }),
    );
  });

  it('evento legado (leitura antiga marcou ACKNOWLEDGED sem autor): recusa devolve a OPEN', async () => {
    const { service, updates, escalations } = build({ ...base, status: 'ACKNOWLEDGED', acknowledgedById: null });
    await service.acknowledgeAlert('irma', 'ev1', 'REJECTED');
    expect(updates[0]).toMatchObject({ status: 'OPEN' });
    expect(escalations).toHaveLength(1);
  });

  it('outro contato reconheceu: recusa não rebaixa', async () => {
    const { service, updates, escalations } = build({ ...base, status: 'ACKNOWLEDGED', acknowledgedById: 'primo' }, 1);
    await service.acknowledgeAlert('irma', 'ev1', 'REJECTED');
    expect(updates).toHaveLength(0);
    expect(escalations).toHaveLength(0);
  });

  it('operador reconheceu no painel: recusa do contato não desfaz', async () => {
    const { service, updates, escalations } = build({ ...base, status: 'ACKNOWLEDGED', acknowledgedById: 'operador' });
    await service.acknowledgeAlert('irma', 'ev1', 'REJECTED');
    expect(updates).toHaveLength(0);
    expect(escalations).toHaveLength(0);
  });

  it('evento ainda OPEN e o contato recusa: escala sem mexer no status', async () => {
    const { service, updates, escalations } = build(base);
    await service.acknowledgeAlert('irma', 'ev1', 'REJECTED');
    expect(updates).toHaveLength(0);
    expect(escalations[0]).toMatchObject({ stage: 'ALL_CONTACTS_REJECTED' });
  });
});
