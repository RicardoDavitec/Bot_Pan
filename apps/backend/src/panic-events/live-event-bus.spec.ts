import { firstValueFrom, take, toArray } from 'rxjs';
import { ROLES_KEY } from '../auth/roles.decorator';
import { LiveEventBusService } from './live-event-bus.service';
import { PanicEventsController } from './panic-events.controller';

function build(opts: { insertFails?: boolean; replay?: unknown[]; pollRows?: unknown[] } = {}) {
  const prisma = {
    $queryRaw: jest.fn(async (strings: TemplateStringsArray) => {
      const sql = strings.join('?');
      if (sql.includes('INSERT')) {
        if (opts.insertFails) throw new Error('db down');
        return [{ id: 42n }];
      }
      if (sql.includes('"id" >')) return opts.replay ?? [];
      return opts.pollRows ?? [];
    }),
    $executeRaw: jest.fn().mockResolvedValue(0),
  };
  return { bus: new LiveEventBusService(prisma as never), prisma };
}

describe('S2.P7 — SSE multi-replica (SUG-009)', () => {
  it('publish grava no outbox e emite localmente com seq (Last-Event-ID)', async () => {
    const { bus } = build();
    const got = firstValueFrom(bus.stream(0).pipe(take(1)));
    await bus.publish({ id: 'ev1' });
    await expect(got).resolves.toEqual({ seq: 42, data: { id: 'ev1' } });
  });

  it('outbox fora do ar: evento ainda sai nesta replica (degrada, nao perde)', async () => {
    const { bus } = build({ insertFails: true });
    const got = firstValueFrom(bus.stream(0).pipe(take(1)));
    await bus.publish({ id: 'ev2' });
    await expect(got).resolves.toEqual({ seq: null, data: { id: 'ev2' } });
  });

  it('reconexao com Last-Event-ID recebe o que perdeu, em ordem', async () => {
    const { bus } = build({
      replay: [
        { id: 11n, origin: 'b', payload: { id: 'a' } },
        { id: 12n, origin: 'b', payload: { id: 'b' } },
      ],
    });
    const got = await firstValueFrom(bus.stream(10).pipe(take(2), toArray()));
    expect(got.map((m) => m.seq)).toEqual([11, 12]);
  });

  it('polling entrega evento de outra replica uma unica vez; ignora o proprio', async () => {
    const { bus } = build({
      pollRows: [
        { id: 50n, origin: 'outra', payload: { id: 'x' } },
        { id: 42n, origin: 'eu', payload: { id: 'mine' } },
      ],
    });
    const received: unknown[] = [];
    bus.stream(0).subscribe((m) => received.push(m));
    await bus.publish({ id: 'mine' });
    await bus.poll();
    await bus.poll();
    expect(received).toEqual([
      { seq: 42, data: { id: 'mine' } },
      { seq: 50, data: { id: 'x' } },
    ]);
  });

  it('stream restrito a OPERADOR e ADMIN_MASTER', () => {
    const roles = Reflect.getMetadata(ROLES_KEY, PanicEventsController.prototype.stream);
    expect(roles).toEqual(['OPERADOR', 'ADMIN_MASTER']);
  });
});
