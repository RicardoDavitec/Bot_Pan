import { ForbiddenException } from '@nestjs/common';
import { AUDIT_CAPABILITY_DENIED, CoverageGuardService } from './coverage-guard.service';

describe('CoverageGuardService (F2.S140.P3)', () => {
  function build(chat: boolean) {
    const coverage = {
      readLevel: () => 1 as const,
      getCapabilities: jest.fn().mockResolvedValue({
        capabilities: {
          panic: true,
          camouflage: true,
          chat,
          health: false,
          portal: { minimal: true, activeManagement: false, full: false },
          samu: false,
        },
      }),
    };
    const prisma = { auditLog: { create: jest.fn(async () => ({})) } };
    const guard = new CoverageGuardService(coverage as never, prisma as never);
    return { guard, prisma };
  }

  it('has/require respeitam a matriz', async () => {
    const { guard } = build(false);
    expect(await guard.has('chat')).toBe(false);
    expect(await guard.has('panic')).toBe(true);
    await expect(guard.require('chat', 'u1')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('audita capability_denied', async () => {
    const { guard, prisma } = build(false);
    await expect(guard.require('health', 'u1')).rejects.toMatchObject({
      response: expect.objectContaining({ code: 'CAPABILITY_DENIED', capability: 'health' }),
    });
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        action: AUDIT_CAPABILITY_DENIED,
        userId: 'u1',
        entityId: 'health',
      }),
    });
  });
});
