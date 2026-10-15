import { NotFoundException } from '@nestjs/common';
import { PanicEventsService, RECEIVED_PAGE_MAX } from './panic-events.service';

type Ev = { id: string; userId: string; createdAt: Date; eventType: string };

const ACCEPTED = new Date('2026-10-10T12:00:00Z');
const OLD = new Date('2026-09-01T12:00:00Z');
const NEW = new Date('2026-10-12T12:00:00Z');

/** Mini-avaliador do `where` de panicEvent.findMany usado pelo servico. */
function matchEvent(ev: Ev, where: Record<string, unknown>): boolean {
  if (Array.isArray(where.OR)) return (where.OR as Record<string, unknown>[]).some((w) => matchEvent(ev, w));
  if (where.userId && typeof where.userId === 'string' && where.userId !== ev.userId) return false;
  const range = where.createdAt as { gte?: Date; lt?: Date } | undefined;
  if (range?.gte && ev.createdAt < range.gte) return false;
  if (range?.lt && ev.createdAt >= range.lt) return false;
  return true;
}

function build(events: Ev[], link = { userId: 'tb', createdAt: OLD, acceptedAt: ACCEPTED as Date | null }) {
  const prisma = {
    user: { findUnique: jest.fn().mockResolvedValue({ role: 'CONTATO' }) },
    emergencyContact: {
      findMany: jest.fn().mockResolvedValue([link]),
      findFirst: jest.fn().mockResolvedValue({ id: 'l1', ...link }),
    },
    panicEvent: {
      findMany: jest.fn(async ({ where, take }: { where: Record<string, unknown>; take: number }) =>
        events
          .filter((e) => matchEvent(e, where))
          .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime())
          .slice(0, take),
      ),
      findUnique: jest.fn(async ({ where }: { where: { id: string } }) => events.find((e) => e.id === where.id) ?? null),
    },
  };
  const service = new PanicEventsService(prisma as never, {} as never, {} as never, {} as never, {} as never);
  return { service, prisma };
}

describe('S3.P1 — contato ve so eventos apos o aceite (SUG-028, RN-041)', () => {
  const old = [1, 2, 3].map((i) => ({ id: `old${i}`, userId: 'tb', createdAt: OLD, eventType: 'PANIC' }));

  it('titular com 3 eventos antigos: contato recem-aceito ve 0', async () => {
    const { service } = build(old);
    await expect(service.findReceived('ta')).resolves.toHaveLength(0);
  });

  it('novo acionamento apos o aceite: contato ve 1', async () => {
    const { service } = build([...old, { id: 'n1', userId: 'tb', createdAt: NEW, eventType: 'PANIC' }]);
    const list = await service.findReceived('ta');
    expect(list.map((e) => e.id)).toEqual(['n1']);
  });

  it('payload sem cpf e sem email', async () => {
    const { service, prisma } = build([]);
    await service.findReceived('ta');
    await service.findReceivedOne('ta', 'x').catch(() => undefined);
    for (const call of [prisma.panicEvent.findMany.mock.calls[0][0], prisma.panicEvent.findUnique.mock.calls[0][0]]) {
      const userSelect = (call as unknown as { select: { user: { select: Record<string, boolean> } } }).select.user.select;
      expect(userSelect).toEqual({ id: true, name: true, phone: true });
    }
  });

  it('paginacao: default 50, teto 100 e cursor before', async () => {
    const many = Array.from({ length: 300 }, (_, i) => ({
      id: `e${i}`,
      userId: 'tb',
      createdAt: new Date(NEW.getTime() + i * 60_000),
      eventType: 'PANIC',
    }));
    const { service } = build(many);
    const first = await service.findReceived('ta');
    expect(first).toHaveLength(50);
    expect(await service.findReceived('ta', { limit: 1000 })).toHaveLength(RECEIVED_PAGE_MAX);
    const next = await service.findReceived('ta', { before: first[first.length - 1].createdAt });
    expect(next[0].createdAt.getTime()).toBeLessThan(first[first.length - 1].createdAt.getTime());
  });

  it('GET received/:idAntigo responde 404', async () => {
    const { service } = build(old);
    await expect(service.findReceivedOne('ta', 'old1')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('vinculo legado sem acceptedAt usa a criacao do vinculo como marco', async () => {
    const { service } = build(old, { userId: 'tb', createdAt: new Date('2026-08-01T00:00:00Z'), acceptedAt: null });
    await expect(service.findReceivedOne('ta', 'old1')).resolves.toMatchObject({ id: 'old1' });
  });
});
