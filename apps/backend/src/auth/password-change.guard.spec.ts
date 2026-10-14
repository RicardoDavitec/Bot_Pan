import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { JwtAuthGuard } from './jwt-auth.guard';
import { isPasswordExpired } from './password-policy';

function context(method: string, url: string, user: Record<string, unknown>): ExecutionContext {
  const req = { method, url, originalUrl: url, user };
  return { switchToHttp: () => ({ getRequest: () => req }) } as unknown as ExecutionContext;
}

describe('JwtAuthGuard com troca de senha pendente (PF4.P2)', () => {
  const guard = new JwtAuthGuard();
  const pending = { id: 'u1', accountStatus: 'ACTIVE', mustChangePassword: true, passwordChangedAt: new Date() };

  beforeAll(() => {
    jest.spyOn(AuthGuard('jwt').prototype, 'canActivate').mockResolvedValue(true);
  });

  afterEach(() => {
    delete process.env.PASSWORD_MAX_AGE_DAYS;
  });

  it('bloqueia rotas comuns com 403 PASSWORD_CHANGE_REQUIRED', async () => {
    await expect(guard.canActivate(context('GET', '/contacts', pending))).rejects.toMatchObject({
      response: expect.objectContaining({ code: 'PASSWORD_CHANGE_REQUIRED' }),
    });
    await expect(guard.canActivate(context('POST', '/panic-events', pending))).rejects.toBeInstanceOf(
      ForbiddenException,
    );
  });

  it('libera troca de senha, logout e /auth/me', async () => {
    await expect(guard.canActivate(context('POST', '/auth/change-password', pending))).resolves.toBe(true);
    await expect(guard.canActivate(context('POST', '/auth/logout', pending))).resolves.toBe(true);
    await expect(guard.canActivate(context('GET', '/api/auth/me', pending))).resolves.toBe(true);
    await expect(guard.canActivate(context('PATCH', '/auth/me', pending))).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('sem pendência ou token de serviço passa direto', async () => {
    await expect(
      guard.canActivate(context('GET', '/contacts', { id: 'u1', accountStatus: 'ACTIVE', mustChangePassword: false, passwordChangedAt: new Date() })),
    ).resolves.toBe(true);
    await expect(guard.canActivate(context('GET', '/samu/x', { id: 'svc', typ: 'service' }))).resolves.toBe(true);
  });

  it('senha vencida pela rotação bloqueia como a marca manual', async () => {
    process.env.PASSWORD_MAX_AGE_DAYS = '1';
    const old = { id: 'u1', accountStatus: 'ACTIVE', mustChangePassword: false, passwordChangedAt: new Date(Date.now() - 2 * 86_400_000) };
    await expect(guard.canActivate(context('GET', '/contacts', old))).rejects.toBeInstanceOf(ForbiddenException);
  });
});

describe('JwtAuthGuard barra conta fora de ACTIVE (S1.P6 / SUG-029)', () => {
  const guard = new JwtAuthGuard();

  beforeAll(() => {
    jest.spyOn(AuthGuard('jwt').prototype, 'canActivate').mockResolvedValue(true);
  });

  it.each(['PENDING', 'REJECTED', 'INACTIVE', undefined])('conta %s recebe 403 em qualquer rota', async (accountStatus) => {
    const user = { id: 'u1', accountStatus, mustChangePassword: false, passwordChangedAt: new Date() };
    await expect(guard.canActivate(context('POST', '/panic-events', user))).rejects.toBeInstanceOf(ForbiddenException);
    await expect(guard.canActivate(context('GET', '/auth/me', user))).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('token de serviço M2M não tem status e passa', async () => {
    await expect(guard.canActivate(context('GET', '/samu/x', { id: 'svc', typ: 'service' }))).resolves.toBe(true);
  });
});

describe('isPasswordExpired (PF4.P2)', () => {
  afterEach(() => {
    delete process.env.PASSWORD_MAX_AGE_DAYS;
  });

  it('desligado por padrão', () => {
    expect(isPasswordExpired(new Date(0))).toBe(false);
  });

  it('com PASSWORD_MAX_AGE_DAYS conta a partir de passwordChangedAt; legado sem data não força', () => {
    process.env.PASSWORD_MAX_AGE_DAYS = '90';
    expect(isPasswordExpired(new Date(Date.now() - 91 * 86_400_000))).toBe(true);
    expect(isPasswordExpired(new Date(Date.now() - 10 * 86_400_000))).toBe(false);
    expect(isPasswordExpired(null)).toBe(false);
  });
});
