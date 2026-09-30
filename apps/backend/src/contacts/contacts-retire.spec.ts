import { BadRequestException } from '@nestjs/common';
import { ContactsService } from './contacts.service';

function setup(role: string) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({ role, contact: true }),
      update: jest.fn().mockReturnValue('user-update'),
    },
    emergencyContact: {
      updateMany: jest.fn().mockReturnValue('links-update'),
      findMany: jest.fn(),
    },
    auditLog: { create: jest.fn().mockReturnValue('audit') },
    $transaction: jest.fn().mockResolvedValue([{}, { count: 3 }, {}]),
  };
  return { service: new ContactsService(prisma as never, {} as never), prisma };
}

describe('ContactsService.retireContactRole (PF3.P4)', () => {
  it('titular deixa o papel: contact = false e encerra todos os vínculos abertos pelo CONTATO', async () => {
    const { service, prisma } = setup('TITULAR');
    const res = await service.retireContactRole('u1', { justification: 'Mudei de cidade' });
    expect(prisma.user.update).toHaveBeenCalledWith({ where: { id: 'u1' }, data: { contact: false } });
    expect(prisma.emergencyContact.updateMany).toHaveBeenCalledWith({
      where: { contactUserId: 'u1', status: { in: ['PENDENTE', 'ATIVO'] } },
      data: expect.objectContaining({ status: 'ENCERRADO', endedBy: 'CONTATO', endReason: 'Mudei de cidade' }),
    });
    expect(prisma.auditLog.create.mock.calls[0][0].data.action).toBe('CONTACT_ROLE_RETIRED');
    expect(res.endedLinks).toBe(3);
  });

  it('perfil Contato não retira o papel', async () => {
    const { service, prisma } = setup('CONTATO');
    await expect(service.retireContactRole('u1', { justification: 'Qualquer' })).rejects.toBeInstanceOf(
      BadRequestException,
    );
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });
});

describe('ContactsService.findPeersForContactUser (PF3.P4)', () => {
  it('co-contatos: só ATIVO e só nome', async () => {
    const { service, prisma } = setup('TITULAR');
    prisma.emergencyContact.findMany
      .mockResolvedValueOnce([{ userId: 't1', user: { id: 't1', name: 'Titular' } }])
      .mockResolvedValueOnce([{ id: 'l9', displayName: 'Apelido do titular', contactUser: { name: 'Beatriz' } }]);
    const groups = await service.findPeersForContactUser('u1');
    expect(prisma.emergencyContact.findMany.mock.calls[1][0].where).toMatchObject({ userId: 't1', status: 'ATIVO' });
    expect(groups).toEqual([{ owner: { id: 't1', name: 'Titular' }, peers: [{ id: 'l9', name: 'Beatriz' }] }]);
  });
});
