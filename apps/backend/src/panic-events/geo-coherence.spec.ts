import { assessCoherence, haversineM } from './geo-coherence.util';
import { PanicEventsService } from './panic-events.service';

const FRANCA = { latitude: -20.5386, longitude: -47.4009 };
const RIBEIRAO = { latitude: -21.1775, longitude: -47.8103 };

describe('S2.P5 — coerencia fisica do rastro (SUG-037)', () => {
  it('haversine Franca -> Ribeirao Preto ~ 82 km', () => {
    const km = haversineM(FRANCA, RIBEIRAO) / 1000;
    expect(km).toBeGreaterThan(75);
    expect(km).toBeLessThan(90);
  });

  it('caminhada de 50 m em 60 s nao e suspeita', () => {
    const t0 = new Date('2026-10-15T10:00:00Z');
    const r = assessCoherence(
      { ...FRANCA, capturedAt: t0 },
      { latitude: FRANCA.latitude + 0.00045, longitude: FRANCA.longitude, capturedAt: new Date(t0.getTime() + 60_000) },
    );
    expect(r.suspect).toBe(false);
    expect(r.speedKmh).toBeLessThan(10);
  });

  it('salto de 80 km em 30 s e suspeito (aceito, so sinalizado)', () => {
    const t0 = new Date('2026-10-15T10:00:00Z');
    const r = assessCoherence({ ...FRANCA, capturedAt: t0 }, { ...RIBEIRAO, capturedAt: new Date(t0.getTime() + 30_000) });
    expect(r.suspect).toBe(true);
    expect(r.speedKmh).toBeGreaterThan(200);
  });

  it('sem ponto anterior: sem velocidade, nao suspeito', () => {
    expect(assessCoherence(null, { ...FRANCA, capturedAt: new Date() })).toEqual({ speedKmh: null, suspect: false });
  });

  it('createSubEvent grava ponto suspeito no rastro e audita panic_event_location_updated', async () => {
    const audit = { create: jest.fn().mockResolvedValue({}) };
    const prisma = {
      panicEvent: {
        findFirst: jest.fn().mockResolvedValue({
          id: 'ev',
          userId: 'ta',
          status: 'OPEN',
          ...FRANCA,
          capturedAt: new Date(Date.now() - 30_000),
        }),
        update: jest.fn(async ({ data }: { data: Record<string, unknown> }) => ({ id: 'ev', ...data, subEvent: 1 })),
      },
      $executeRaw: jest.fn().mockResolvedValue(1),
    };
    const service = new PanicEventsService(prisma as never, audit as never, {} as never, {} as never, {} as never);
    await service.createSubEvent('ta', 'ev', { ...RIBEIRAO, accuracyM: 10, capturedAt: new Date().toISOString() } as never);

    const trailJson = String(prisma.$executeRaw.mock.calls[0][1]);
    expect(JSON.parse(trailJson)[0]).toMatchObject({ suspect: true });
    expect(audit.create).toHaveBeenCalledWith(
      'ta',
      expect.objectContaining({
        action: 'panic_event_location_updated',
        metadata: expect.objectContaining({ suspect: true, trackingUpdates: 1 }),
      }),
    );
  });
});
