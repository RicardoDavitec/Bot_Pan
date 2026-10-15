import { canWriteRoom } from './panic-event-room.rules';
import { PanicEventsService } from './panic-events.service';

function build(status: string) {
  const updates: Array<Record<string, unknown>> = [];
  const prisma = {
    panicEvent: {
      findUnique: jest.fn().mockResolvedValue({ id: 'ev1', eventType: 'PANIC', status, userId: 'titular' }),
      update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        updates.push(data);
        return { id: 'ev1', status, ...data };
      }),
    },
    panicEscalationLog: {
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({}),
      update: jest.fn().mockResolvedValue({}),
    },
  };
  const service = new PanicEventsService(
    prisma as never,
    { create: jest.fn().mockResolvedValue({}) } as never,
    {} as never,
    {} as never,
    {} as never,
  );
  return { service, updates };
}

describe('S2.P3 — importacao SAMU nao fecha a sala (SUG-027)', () => {
  it('sala escrevivel em OPEN, ACKNOWLEDGED e IN_PROGRESS; fechada em CLOSED', () => {
    expect(canWriteRoom('OPEN')).toBe(true);
    expect(canWriteRoom('ACKNOWLEDGED')).toBe(true);
    expect(canWriteRoom('IN_PROGRESS')).toBe(true);
    expect(canWriteRoom('CLOSED')).toBe(false);
  });

  it('importar evento ACKNOWLEDGED preserva status e grava samuStatus=IMPORTED', async () => {
    const { service, updates } = build('ACKNOWLEDGED');
    await service.markImportedBySamu('ev1', { samuProtocol: ' P-1 ' }).catch(() => undefined);
    expect(updates[0]).toMatchObject({ samuStatus: 'IMPORTED', samuProtocol: 'P-1' });
    expect(updates[0]).not.toHaveProperty('status');
  });

  it('importar evento OPEN sobe para ACKNOWLEDGED (nunca IMPORTADO)', async () => {
    const { service, updates } = build('OPEN');
    await service.markImportedBySamu('ev1', { samuProtocol: 'P-2' }).catch(() => undefined);
    expect(updates[0]).toMatchObject({ samuStatus: 'IMPORTED', status: 'ACKNOWLEDGED' });
    expect(canWriteRoom(String(updates[0].status))).toBe(true);
  });
});
