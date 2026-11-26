import { BadRequestException } from '@nestjs/common';
import { CoverageCapabilitiesService } from './coverage-capabilities.service';
import {
  AUDIT_COVERAGE_LEVEL_CHANGED,
  WARNING_N1_NOT_RECOMMENDED,
  WARNING_N4_SAMU_OFF,
} from './coverage-capabilities.types';

describe('CoverageCapabilitiesService (F2.S140.P1/P2)', () => {
  function build(level: number, samuOn: boolean) {
    const settings = { coverageLevel: level };
    const config = {
      read: () => ({ ...settings }),
      write: jest.fn(async (patch: { coverageLevel?: number }, _actor?: string) => {
        if (patch.coverageLevel != null) settings.coverageLevel = patch.coverageLevel;
        return { ...settings };
      }),
      writeCoverageLevel: jest.fn(async (level: number, _actor?: string) => {
        settings.coverageLevel = level;
        return { ...settings };
      }),
    };
    const samuCapabilities = {
      getCapabilities: jest.fn().mockResolvedValue({ integrationEnabled: samuOn }),
    };
    const prisma = {
      auditLog: { create: jest.fn(async () => ({})) },
    };
    const service = new CoverageCapabilitiesService(config as never, samuCapabilities as never, prisma as never);
    return { service, config, prisma, settings };
  }

  it('GET monta level + capabilities + warnings N1', async () => {
    const { service } = build(1, false);
    const out = await service.getCapabilities();
    expect(out.version).toBe(1);
    expect(out.level).toBe(1);
    expect(out.capabilities.chat).toBe(false);
    expect(out.warnings).toContain(WARNING_N1_NOT_RECOMMENDED);
    expect(out.audio).toEqual({ panicS: 30, healthS: 45 });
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

  it('PUT N1 sem acknowledgeN1Risk → 400', async () => {
    const { service, config } = build(4, true);
    await expect(service.setLevel('admin-1', 1, false)).rejects.toBeInstanceOf(BadRequestException);
    expect(config.writeCoverageLevel).not.toHaveBeenCalled();
  });

  it('PUT N1 com acknowledge grava, audita e devolve capabilities', async () => {
    const { service, config, prisma } = build(4, true);
    const out = await service.setLevel('admin-1', 1, true);
    expect(config.writeCoverageLevel).toHaveBeenCalledWith(1, 'admin-1');
    expect(config.write).not.toHaveBeenCalled();
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        userId: 'admin-1',
        action: AUDIT_COVERAGE_LEVEL_CHANGED,
        metadata: expect.objectContaining({ from: 4, to: 1, acknowledgeN1Risk: true }),
      }),
    });
    expect(out.changed).toBe(true);
    expect(out.previousLevel).toBe(4);
    expect(out.level).toBe(1);
    expect(out.capabilities.chat).toBe(false);
  });

  it('PUT mesmo nivel nao grava nem audita coverage_level_changed', async () => {
    const { service, config, prisma } = build(3, true);
    const out = await service.setLevel('admin-1', 3, false);
    expect(out.changed).toBe(false);
    expect(config.writeCoverageLevel).not.toHaveBeenCalled();
    expect(prisma.auditLog.create).not.toHaveBeenCalled();
  });

  it('PUT N2 a partir de N4 nao exige ack N1', async () => {
    const { service, config } = build(4, true);
    const out = await service.setLevel('admin-1', 2, false);
    expect(config.writeCoverageLevel).toHaveBeenCalledWith(2, 'admin-1');
    expect(out.level).toBe(2);
    expect(out.capabilities.chat).toBe(true);
    expect(out.capabilities.health).toBe(false);
  });
});
