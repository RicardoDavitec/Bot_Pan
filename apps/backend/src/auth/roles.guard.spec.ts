import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { RolesGuard } from './roles.guard';

describe('RolesGuard (M2M scopes)', () => {
  const reflector = {
    getAllAndOverride: jest.fn(),
  } as unknown as Reflector;

  const guard = new RolesGuard(reflector);

  function ctxWithUser(user: object) {
    return {
      switchToHttp: () => ({
        getRequest: () => ({ user }),
      }),
      getHandler: () => ({}),
      getClass: () => ({}),
    } as ExecutionContext;
  }

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('permite cliente service com escopo events:read', () => {
    (reflector.getAllAndOverride as jest.Mock).mockImplementation((key: string) => {
      if (key === 'roles') return ['ADMIN', 'ADMIN_MASTER'];
      if (key === 'scopes') return ['events:read'];
      return undefined;
    });

    expect(
      guard.canActivate(
        ctxWithUser({ typ: 'service', scopes: ['events:read', 'stations:read'], id: 'samu-operacional' }),
      ),
    ).toBe(true);
  });

  it('nega cliente service sem escopo exigido', () => {
    (reflector.getAllAndOverride as jest.Mock).mockImplementation((key: string) => {
      if (key === 'roles') return ['ADMIN', 'ADMIN_MASTER'];
      if (key === 'scopes') return ['events:read'];
      return undefined;
    });

    expect(() =>
      guard.canActivate(ctxWithUser({ typ: 'service', scopes: ['stations:read'], id: 'x' })),
    ).toThrow(ForbiddenException);
  });

  it('permite usuario admin humano por role', () => {
    (reflector.getAllAndOverride as jest.Mock).mockImplementation((key: string) => {
      if (key === 'roles') return ['ADMIN', 'ADMIN_MASTER'];
      if (key === 'scopes') return ['events:read'];
      return undefined;
    });

    expect(guard.canActivate(ctxWithUser({ role: 'ADMIN', id: 'u1' }))).toBe(true);
  });
});
