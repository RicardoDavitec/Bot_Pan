import { Logger } from '@nestjs/common';
import { osrmNearest, osrmRoute, osrmMatch } from './osrm-client';
import { SnapService } from './snap.service';
import { PlantaoAlertService } from './plantao-alert.service';

jest.mock('./osrm-client', () => ({
  osrmNearest: jest.fn(),
  osrmRoute: jest.fn(),
  osrmMatch: jest.fn(),
}));

const nearest = osrmNearest as jest.MockedFunction<typeof osrmNearest>;
const route = osrmRoute as jest.MockedFunction<typeof osrmRoute>;
const match = osrmMatch as jest.MockedFunction<typeof osrmMatch>;

describe('SnapService (R2.P3)', () => {
  const env = { ...process.env };

  afterEach(() => {
    process.env = { ...env };
    nearest.mockReset();
    route.mockReset();
    match.mockReset();
  });

  function svc() {
    return new SnapService(new PlantaoAlertService());
  }

  it('SNAP_BACKEND=raw nao chama OSRM', async () => {
    process.env.SNAP_BACKEND = 'raw';
    process.env.SNAP_CACHE = 'memory';
    const out = await svc().resolve(-20.5386, -47.4008, 'u1');
    expect(out.source).toBe('raw_gps');
    expect(out.latitude).toBe(-20.5386);
    expect(nearest).not.toHaveBeenCalled();
  });

  it('fora do raio 110 km grava cru sem OSRM', async () => {
    process.env.SNAP_BACKEND = 'auto';
    process.env.SNAP_CACHE = 'memory';
    const lat = -20.5386 + 150 / 111;
    const out = await svc().resolve(lat, -47.4008, 'u1');
    expect(out.source).toBe('raw_gps');
    expect(nearest).not.toHaveBeenCalled();
  });

  it('OSRM ok persiste snapped e segunda chamada usa cache', async () => {
    process.env.SNAP_BACKEND = 'auto';
    process.env.SNAP_CACHE = 'memory';
    nearest.mockResolvedValue({ lat: -20.538578, lng: -47.400904 });
    const s = svc();
    const a = await s.resolve(-20.5386, -47.4008, 'u1');
    expect(a.source).toBe('osrm');
    expect(a.latitude).toBeCloseTo(-20.538578);
    const b = await s.resolve(-20.53861, -47.40082, 'u1');
    expect(b.source).toBe('cache');
    expect(nearest).toHaveBeenCalledTimes(1);
  });

  it('OSRM down devolve GPS cru (nao lanca)', async () => {
    process.env.SNAP_BACKEND = 'auto';
    process.env.SNAP_CACHE = 'memory';
    nearest.mockResolvedValue(null);
    const out = await svc().resolve(-20.5386, -47.4008, 'u1');
    expect(out.source).toBe('raw_gps');
    expect(out.latitude).toBe(-20.5386);
  });

  it('log JSON so tem source/lat/lng/unitId (RN-SNAP-05)', async () => {
    process.env.SNAP_BACKEND = 'raw';
    process.env.SNAP_CACHE = 'memory';
    const s = svc();
    const log = jest.spyOn(Logger.prototype, 'log').mockImplementation(() => undefined);
    await s.resolve(-20.5386, -47.4008, 'unit-interno');
    const line = String(log.mock.calls[0][0]);
    expect(line).toContain('"source":"raw_gps"');
    expect(line).not.toMatch(/telefone|placa|endereco|patientName|occurrence/i);
    log.mockRestore();
  });

  it('roadSegment devolve geometria OSRM entre pings', async () => {
    process.env.SNAP_BACKEND = 'auto';
    process.env.SNAP_CACHE = 'memory';
    route.mockResolvedValue([
      { lat: -20.539, lng: -47.401 },
      { lat: -20.539, lng: -47.4 },
      { lat: -20.5388, lng: -47.3995 },
    ]);
    const out = await svc().roadSegment(
      { lat: -20.539, lng: -47.401, at: new Date('2026-09-16T11:00:00Z') },
      { lat: -20.5388, lng: -47.3995, at: new Date('2026-09-16T11:00:20Z') },
    );
    expect(out).toHaveLength(3);
    expect(route).toHaveBeenCalled();
  });

  it('roadSegment nao chama OSRM se SNAP_BACKEND=raw', async () => {
    process.env.SNAP_BACKEND = 'raw';
    const out = await svc().roadSegment(
      { lat: -20.539, lng: -47.401 },
      { lat: -20.5388, lng: -47.3995 },
    );
    expect(out).toBeNull();
    expect(route).not.toHaveBeenCalled();
  });

  it('roadSegment descarta volta de quarteirao', async () => {
    process.env.SNAP_BACKEND = 'auto';
    process.env.SNAP_CACHE = 'memory';
    const from = { lat: -20.5392, lng: -47.4006, at: new Date('2026-09-16T11:00:00Z') };
    const to = { lat: -20.5392, lng: -47.3994, at: new Date('2026-09-16T11:00:20Z') };
    route.mockResolvedValue([
      { lat: from.lat, lng: from.lng },
      { lat: -20.5383, lng: from.lng },
      { lat: -20.5383, lng: to.lng },
      { lat: to.lat, lng: to.lng },
    ]);
    const out = await svc().roadSegment(from, to);
    expect(out).toBeNull();
  });

  it('resolveWithSegment usa match do GPS cru', async () => {
    process.env.SNAP_BACKEND = 'auto';
    process.env.SNAP_CACHE = 'memory';
    nearest.mockResolvedValue({ lat: -20.539, lng: -47.401 });
    match.mockResolvedValue({
      snapped: [
        { lat: -20.539, lng: -47.401 },
        { lat: -20.539, lng: -47.4 },
      ],
      geometry: [
        { lat: -20.539, lng: -47.401 },
        { lat: -20.539, lng: -47.4005 },
        { lat: -20.539, lng: -47.4 },
      ],
    });
    const s = svc();
    const first = await s.resolveWithSegment(
      { lat: -20.5392, lng: -47.4011, at: new Date('2026-09-16T11:00:00Z'), accuracyM: 12 },
      null,
      'u1',
    );
    expect(first.segment).toBeNull();
    const second = await s.resolveWithSegment(
      { lat: -20.5391, lng: -47.4001, at: new Date('2026-09-16T11:00:15Z'), accuracyM: 12 },
      { lat: first.snap.latitude, lng: first.snap.longitude, at: new Date('2026-09-16T11:00:00Z') },
      'u1',
    );
    expect(second.snap.source).toBe('osrm');
    expect(second.segment?.length).toBeGreaterThanOrEqual(2);
    expect(match).toHaveBeenCalled();
  });
});
