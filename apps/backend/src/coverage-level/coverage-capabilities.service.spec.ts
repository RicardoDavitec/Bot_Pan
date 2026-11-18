import { CoverageCapabilitiesService } from './coverage-capabilities.service';
import { WARNING_N1_NOT_RECOMMENDED, WARNING_N4_SAMU_OFF } from './coverage-capabilities.types';

describe('CoverageCapabilitiesService (F2.S140.P1)', () => {
  function build(level: number, samuOn: boolean) {
    const config = { read: () => ({ coverageLevel: level }) };
    const samuCapabilities = {
      getCapabilities: jest.fn().mockResolvedValue({ integrationEnabled: samuOn }),
    };
    const service = new CoverageCapabilitiesService(config as never, samuCapabilities as never);
    return { service, samuCapabilities };
  }

  it('GET monta level + capabilities + warnings N1', async () => {
    const { service } = build(1, false);
    const out = await service.getCapabilities();
    expect(out.version).toBe(1);
    expect(out.level).toBe(1);
    expect(out.capabilities.chat).toBe(false);
    expect(out.warnings).toContain(WARNING_N1_NOT_RECOMMENDED);
  });

  it('N4 com SAMU off avisa e samu=false', async () => {
    const { service } = build(4, false);
    const out = await service.getCapabilities();
    expect(out.capabilities.samu).toBe(false);
    expect(out.warnings).toContain(WARNING_N4_SAMU_OFF);
  });

  it('nivel invalido no settings cai em 4', () => {
    const { service } = build(99 as never, true);
    expect(service.readLevel()).toBe(4);
  });
});
