import { HttpException } from '@nestjs/common';
import { ContactsService } from './contacts.service';

function setup(opts: { existing?: { id: string; phone: string } | null; openInvite?: unknown; recentSend?: boolean } = {}) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({ name: 'Titular', role: 'TITULAR' }),
      findFirst: jest.fn().mockResolvedValue(opts.existing ?? null),
    },
    emergencyContact: {
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockResolvedValue({ id: 'link-1', status: 'PENDENTE', contactUser: {} }),
    },
    contactInvite: {
      findFirst: jest.fn().mockResolvedValue(opts.openInvite ?? null),
      findMany: jest.fn().mockResolvedValue([]),
      create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'inv-1', ...data })),
      update: jest.fn().mockResolvedValue({}),
    },
    auditLog: {
      create: jest.fn().mockResolvedValue({}),
      findFirst: jest.fn().mockResolvedValue(opts.recentSend ? { id: 'a1' } : null),
    },
  };
  const messages = {
    publicOrigin: () => 'https://painel.test',
    sendSms: jest.fn().mockResolvedValue({ ok: true }),
    sendEmail: jest.fn().mockResolvedValue({ ok: true }),
  };
  return { service: new ContactsService(prisma as never, messages as never), prisma, messages };
}

const dto = { name: 'Maria Souza', phone: '(16) 99999-0000', email: 'maria@teste.com' };

describe('ContactsService.invite (PF3.P2)', () => {
  it('celular de conta existente vira vínculo PENDENTE com o nome digitado e SMS', async () => {
    const { service, prisma, messages } = setup({ existing: { id: 'u-2', phone: '16999990000' } });
    const res = await service.invite('titular-1', dto);
    expect(prisma.emergencyContact.create).toHaveBeenCalledWith(
      expect.objectContaining({ data: { userId: 'titular-1', contactUserId: 'u-2', displayName: 'Maria Souza' } }),
    );
    expect(prisma.contactInvite.create).not.toHaveBeenCalled();
    expect(messages.sendSms).toHaveBeenCalledTimes(1);
    expect(res).toEqual({ message: expect.stringContaining('Convite enviado') });
  });

  it('sem conta cria convite de 7 dias e envia SMS + e-mail com o link de cadastro', async () => {
    const { service, prisma, messages } = setup();
    const res = await service.invite('titular-1', dto);
    const data = prisma.contactInvite.create.mock.calls[0][0].data;
    expect(data.phone).toBe('16999990000');
    expect(data.expiresAt.getTime() - Date.now()).toBeGreaterThan(6.9 * 24 * 3600_000);
    expect(messages.sendSms.mock.calls[0][1]).toContain(`/signup?perfil=CONTATO&convite=${data.code}`);
    expect(messages.sendSms.mock.calls[0][1]).toContain('/portal/app');
    expect(messages.sendSms.mock.calls[0][1]).toContain('SAFARI');
    expect(messages.sendEmail).toHaveBeenCalledWith('maria@teste.com', expect.any(String), expect.any(String));
    expect(res).toEqual({ message: expect.stringContaining('Convite enviado') });
  });

  it('convite aberto para o mesmo celular não duplica nem reenvia', async () => {
    const { service, prisma, messages } = setup({ openInvite: { id: 'inv-0' } });
    await service.invite('titular-1', dto);
    expect(prisma.contactInvite.create).not.toHaveBeenCalled();
    expect(messages.sendSms).not.toHaveBeenCalled();
  });

  it('reenvio bloqueado se já houve envio na última hora', async () => {
    const { service } = setup({ recentSend: true });
    await expect(service.resendInvite('titular-1', 'inv-1')).rejects.toBeInstanceOf(HttpException);
  });
});

describe('ContactsService.consumeInvitesFor (PF3.P2)', () => {
  it('convites abertos para o celular/CPF viram vínculos no cadastro', async () => {
    const { service, prisma } = setup();
    prisma.contactInvite.findMany.mockResolvedValue([
      { id: 'inv-1', ownerUserId: 'titular-1', name: 'Maria', displayName: 'Mãe' },
    ]);
    const count = await service.consumeInvitesFor('u-new', '(16) 99999-0000', '12345678901');
    expect(count).toBe(1);
    expect(prisma.contactInvite.findMany.mock.calls[0][0].where.OR).toEqual([
      { cpf: '12345678901' },
      { phone: '16999990000' },
    ]);
    expect(prisma.emergencyContact.create).toHaveBeenCalled();
    expect(prisma.contactInvite.update).toHaveBeenCalledWith(
      expect.objectContaining({ data: expect.objectContaining({ linkId: 'link-1' }) }),
    );
  });
});
