import { BadRequestException } from '@nestjs/common';
import { PasswordRecoveryService, RECOVERY_MAX_ATTEMPTS } from './password-recovery.service';

type UserRow = { id: string; phone: string | null; accountStatus: string } | null;

function setup(user: UserRow, opts: { recent?: boolean; pending?: Record<string, unknown> | null } = {}) {
  const prisma = {
    user: {
      findFirst: jest.fn().mockResolvedValue(user),
      findUnique: jest.fn().mockResolvedValue(user),
      update: jest.fn().mockReturnValue('user-update'),
    },
    verificationCode: {
      findFirst: jest
        .fn()
        .mockImplementation(({ where }) =>
          Promise.resolve(where.createdAt ? (opts.recent ? { id: 'old' } : null) : (opts.pending ?? null)),
        ),
      updateMany: jest.fn().mockReturnValue('invalidate'),
      create: jest.fn().mockImplementation(({ data }) => {
        created = data;
        return 'create';
      }),
      update: jest.fn().mockResolvedValue({}),
    },
    refreshToken: { deleteMany: jest.fn().mockReturnValue('tokens') },
    auditLog: { create: jest.fn().mockReturnValue('audit') },
    $transaction: jest.fn().mockResolvedValue([{}, { id: 'vc-1' }]),
  };
  let created: { codeHash: string; purpose: string; expiresAt: Date } | undefined;
  const messages = { sendSms: jest.fn().mockResolvedValue({ ok: true }) };
  const config = { get: () => 'segredo-teste' };
  const service = new PasswordRecoveryService(prisma as never, messages as never, config as never);
  return { service, prisma, messages, created: () => created };
}

const active = { id: 'u1', phone: '16999990000', accountStatus: 'ACTIVE' };

async function sentCode(messages: { sendSms: jest.Mock }): Promise<string> {
  const text: string = messages.sendSms.mock.calls[0][1];
  return text.match(/\d{6}/)![0];
}

describe('PasswordRecoveryService.start (PF4.P1)', () => {
  it('conta ativa recebe código de 6 dígitos por SMS, válido por 10 min', async () => {
    const { service, messages, created } = setup(active);
    const res = await service.start('Pessoa@Teste.com');
    expect(messages.sendSms).toHaveBeenCalledWith('16999990000', expect.stringMatching(/\d{6}/), expect.anything());
    expect(created()!.purpose).toBe('PASSWORD_RESET');
    expect(created()!.expiresAt.getTime() - Date.now()).toBeLessThanOrEqual(10 * 60_000);
    expect(res.message).toContain('Se os dados estiverem corretos');
  });

  it('conta inativa usa finalidade ACCOUNT_REACTIVATION', async () => {
    const { service, created } = setup({ ...active, accountStatus: 'INACTIVE' });
    await service.start('12345678901');
    expect(created()!.purpose).toBe('ACCOUNT_REACTIVATION');
  });

  it('identificador desconhecido ou sem celular: mesma resposta, sem SMS', async () => {
    const a = setup(null);
    const b = setup({ ...active, phone: null });
    const ra = await a.service.start('ninguem@teste.com');
    const rb = await b.service.start('ninguem@teste.com');
    expect(ra).toEqual(rb);
    expect(a.messages.sendSms).not.toHaveBeenCalled();
    expect(b.messages.sendSms).not.toHaveBeenCalled();
  });

  it('no máximo um envio a cada 60 s', async () => {
    const { service, messages } = setup(active, { recent: true });
    await service.start('pessoa@teste.com');
    expect(messages.sendSms).not.toHaveBeenCalled();
  });
});

describe('PasswordRecoveryService.complete (PF4.P1)', () => {
  async function issued(user = active) {
    const first = setup(user);
    await first.service.start('pessoa@teste.com');
    return { code: await sentCode(first.messages), codeHash: first.created()!.codeHash };
  }

  it('sem código válido (expirado ou inexistente) nada muda', async () => {
    const { service, prisma } = setup(active, { pending: null });
    await expect(service.complete('pessoa@teste.com', '123456', 'NovaSenha1')).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('código errado soma tentativa e não troca a senha', async () => {
    const { code, codeHash } = await issued();
    const wrong = code === '000000' ? '111111' : '000000';
    const { service, prisma } = setup(active, { pending: { id: 'vc-1', purpose: 'PASSWORD_RESET', codeHash, attempts: 0 } });
    await expect(service.complete('pessoa@teste.com', wrong, 'NovaSenha1')).rejects.toThrow('Restam 4');
    expect(prisma.verificationCode.update).toHaveBeenCalledWith({ where: { id: 'vc-1' }, data: { attempts: { increment: 1 } } });
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('tentativas esgotadas bloqueiam mesmo com o código certo', async () => {
    const { code, codeHash } = await issued();
    const { service, prisma } = setup(active, {
      pending: { id: 'vc-1', purpose: 'PASSWORD_RESET', codeHash, attempts: RECOVERY_MAX_ATTEMPTS },
    });
    await expect(service.complete('pessoa@teste.com', code, 'NovaSenha1')).rejects.toThrow('Muitas tentativas');
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('código certo troca a senha, revoga refresh tokens e reativa conta inativa', async () => {
    const inactive = { ...active, accountStatus: 'INACTIVE' };
    const { code, codeHash } = await issued(inactive);
    const { service, prisma } = setup(inactive, {
      pending: { id: 'vc-1', purpose: 'ACCOUNT_REACTIVATION', codeHash, attempts: 2 },
    });
    const res = await service.complete('pessoa@teste.com', code, 'NovaSenha1');
    const data = prisma.user.update.mock.calls[0][0].data;
    expect(data).toMatchObject({ mustChangePassword: false, accountStatus: 'ACTIVE' });
    expect(prisma.refreshToken.deleteMany).toHaveBeenCalledWith({ where: { userId: 'u1' } });
    expect(prisma.auditLog.create.mock.calls[0][0].data.action).toBe('ACCOUNT_REACTIVATED_BY_CODE');
    expect(res.message).toContain('reativada');
  });
});
