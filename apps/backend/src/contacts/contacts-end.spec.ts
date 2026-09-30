import { NotFoundException } from '@nestjs/common';
import { ContactsService } from './contacts.service';

function setup(opts: { pendingLink?: unknown; openLink?: unknown; invite?: unknown } = {}) {
  const prisma = {
    emergencyContact: {
      findFirst: jest.fn().mockImplementation(({ where }) =>
        Promise.resolve(where.status === 'PENDENTE' ? (opts.pendingLink ?? null) : (opts.openLink ?? null)),
      ),
      update: jest.fn().mockResolvedValue({}),
    },
    contactInvite: {
      findFirst: jest.fn().mockResolvedValue(opts.invite ?? null),
      update: jest.fn().mockResolvedValue({}),
    },
    auditLog: { create: jest.fn().mockResolvedValue({}) },
    $transaction: jest.fn().mockResolvedValue([]),
  };
  return { service: new ContactsService(prisma as never, {} as never), prisma };
}

describe('ContactsService encerramento (PF3.P3)', () => {
  it('recusa: vínculo PENDENTE vira ENCERRADO pelo CONTATO com auditoria', async () => {
    const { service, prisma } = setup({ pendingLink: { id: 'l1', userId: 't1', user: { name: 'Ana' } } });
    await service.declineInvite('c1', 'l1', 'Não conheço');
    expect(prisma.emergencyContact.update).toHaveBeenCalledWith({
      where: { id: 'l1' },
      data: expect.objectContaining({ status: 'ENCERRADO', endedBy: 'CONTATO', endReason: 'Não conheço' }),
    });
    expect(prisma.auditLog.create.mock.calls[0][0].data.action).toBe('CONTACT_INVITE_DECLINED');
  });

  it('recusa de convite inexistente ou já respondido → 404', async () => {
    const { service } = setup();
    await expect(service.declineInvite('c1', 'x')).rejects.toBeInstanceOf(NotFoundException);
  });

  it('operador encerra com motivo, endedBy OPERADOR e ator na auditoria', async () => {
    const { service, prisma } = setup({ openLink: { id: 'l2', contactUserId: 'c2' } });
    await service.removeByOperator('t1', 'l2', 'op-1', 'Pedido da família');
    expect(prisma.emergencyContact.update).toHaveBeenCalledWith({
      where: { id: 'l2' },
      data: expect.objectContaining({ endedBy: 'OPERADOR', endReason: 'Pedido da família' }),
    });
    const audit = prisma.auditLog.create.mock.calls[0][0].data;
    expect(audit).toMatchObject({ userId: 'op-1', action: 'CONTACT_LINK_ENDED' });
  });

  it('titular cancela convite aberto sem tocar em vínculos', async () => {
    const { service, prisma } = setup({ invite: { id: 'inv-1' } });
    await expect(service.remove('t1', 'inv-1')).resolves.toEqual({ message: 'Convite cancelado' });
    expect(prisma.contactInvite.update).toHaveBeenCalled();
    expect(prisma.emergencyContact.update).not.toHaveBeenCalled();
  });
});
