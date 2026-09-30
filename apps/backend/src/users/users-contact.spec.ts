import { UsersService } from './users.service';

type Existing = { role: string; service: string | null; contact: boolean };

function setup(existing: Existing) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({
        id: 'u1',
        ...existing,
        sigsMatricula: null,
        accountStatus: 'ACTIVE',
      }),
      findFirst: jest.fn().mockResolvedValue(null),
      update: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'u1', ...data })),
    },
    emergencyContact: { updateMany: jest.fn().mockResolvedValue({ count: 2 }) },
    caregiverProfile: { upsert: jest.fn() },
  };
  const service = new UsersService(prisma as never, {} as never, {} as never);
  return { service, prisma };
}

const savedContact = (prisma: ReturnType<typeof setup>['prisma']) =>
  prisma.user.update.mock.calls[0][0].data.contact;

describe('UsersService.update — chave «Também é contato» (PF2.P2)', () => {
  it('editar sem enviar contact preserva o papel', async () => {
    const { service, prisma } = setup({ role: 'TITULAR', service: 'PANIC', contact: true });
    await service.update('u1', { name: 'Novo nome' });
    expect(savedContact(prisma)).toBe(true);
    expect(prisma.emergencyContact.updateMany).not.toHaveBeenCalled();
  });

  it('trocar o perfil preserva contact', async () => {
    const { service, prisma } = setup({ role: 'TITULAR', service: 'PANIC', contact: true });
    await service.update('u1', { role: 'CUIDADOR' });
    expect(savedContact(prisma)).toBe(true);
  });

  it('operador estende o papel de contato a um titular', async () => {
    const { service, prisma } = setup({ role: 'TITULAR', service: 'PANIC', contact: false });
    await service.update('u1', { contact: true });
    expect(savedContact(prisma)).toBe(true);
  });

  it('desmarcar encerra vínculos abertos em que o usuário é contato', async () => {
    const { service, prisma } = setup({ role: 'TITULAR', service: 'PANIC', contact: true });
    await service.update('u1', { contact: false });
    expect(savedContact(prisma)).toBe(false);
    expect(prisma.emergencyContact.updateMany).toHaveBeenCalledWith({
      where: { contactUserId: 'u1', status: { in: ['PENDENTE', 'ATIVO'] } },
      data: expect.objectContaining({ status: 'ENCERRADO', endedBy: 'OPERADOR' }),
    });
  });

  it('senha definida pelo operador é temporária (PF2.P3)', async () => {
    const { service, prisma } = setup({ role: 'TITULAR', service: 'PANIC', contact: false });
    await service.update('u1', { password: 'Temporaria1' }, { role: 'ADMIN_MASTER', service: null } as never);
    expect(prisma.user.update.mock.calls[0][0].data.mustChangePassword).toBe(true);
  });

  it('senha trocada pelo próprio usuário não exige nova troca (PF2.P3)', async () => {
    const { service, prisma } = setup({ role: 'TITULAR', service: 'PANIC', contact: false });
    await service.update('u1', { password: 'MinhaSenha1' });
    expect(prisma.user.update.mock.calls[0][0].data.mustChangePassword).toBe(false);
  });

  it('perfil Contato fica sempre com contact', async () => {
    const { service, prisma } = setup({ role: 'CONTATO', service: null, contact: true });
    await service.update('u1', { contact: false });
    expect(savedContact(prisma)).toBe(true);
    expect(prisma.emergencyContact.updateMany).not.toHaveBeenCalled();
  });
});
