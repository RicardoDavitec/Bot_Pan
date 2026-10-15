import { readFileSync } from 'fs';
import { join } from 'path';
import { PanicEventsService } from './panic-events.service';
import { defaultAudioDurationS } from '../config/panic.config';

describe('S4.P4 — constantes, enums e origem do ponto (SUG-016/017/020/021)', () => {
  const current = new Date();

  function build() {
    const writes: Record<string, unknown>[] = [];
    const prisma = {
      panicEvent: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'ev',
          userId: 'ta',
          status: 'OPEN',
          latitude: -20.5,
          longitude: -47.4,
          capturedAt: current,
        }),
        update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          writes.push(data);
          return { id: 'ev', status: 'OPEN', eventType: 'PANIC', subEvent: 2, ...data };
        }),
      },
      $executeRaw: jest.fn().mockResolvedValue(1),
    };
    const service = new PanicEventsService(prisma as never, { create: jest.fn() } as never, {} as never, {} as never, {} as never);
    return { service, prisma, writes };
  }

  const trailJson = (prisma: { $executeRaw: jest.Mock }) =>
    JSON.parse(prisma.$executeRaw.mock.calls[0][1] as string) as Array<Record<string, unknown>>;

  it('ponto da fila offline (anterior a posicao corrente) entra no rastro e nao move a posicao', async () => {
    const { service, prisma, writes } = build();
    const old = new Date(current.getTime() - 2 * 3600_000).toISOString();
    await service.createSubEvent('ta', 'ev', {
      latitude: -20.51,
      longitude: -47.41,
      accuracyM: 5,
      capturedAt: old,
      source: 'OFFLINE_SYNC',
    } as never);
    expect(trailJson(prisma)[0]).toMatchObject({ source: 'OFFLINE_SYNC' });
    expect(writes[0]).not.toHaveProperty('latitude');
    expect(writes[0]).toHaveProperty('subEvent');
  });

  it('ponto ao vivo sem source vira LIVE e atualiza a posicao', async () => {
    const { service, prisma, writes } = build();
    await service.createSubEvent('ta', 'ev', {
      latitude: -20.5001,
      longitude: -47.4001,
      accuracyM: 5,
      capturedAt: new Date(current.getTime() + 30_000).toISOString(),
    } as never);
    expect(trailJson(prisma)[0]).toMatchObject({ source: 'LIVE' });
    expect(writes[0]).toMatchObject({ latitude: -20.5001 });
  });

  it('duracao padrao do audio por tipo (sem numero magico)', () => {
    delete process.env.PANIC_AUDIO_DURATION_S;
    delete process.env.HEALTH_AUDIO_DURATION_S;
    expect(defaultAudioDurationS('PANIC')).toBe(30);
    expect(defaultAudioDurationS('HEALTH')).toBe(45);
    const source = readFileSync(join(__dirname, 'panic-events.service.ts'), 'utf8');
    expect(source).not.toMatch(/audioDurationS \?\? 30/);
  });

  it('schema: Station.service enum e Device unico por (userId, deviceIdentifier)', () => {
    const schema = readFileSync(join(__dirname, '..', '..', 'prisma', 'schema.prisma'), 'utf8');
    expect(schema).toMatch(/service\s+StationService\s+@default\(PANIC\)/);
    expect(schema).toMatch(/@@unique\(\[userId, deviceIdentifier\]\)/);
  });
});
