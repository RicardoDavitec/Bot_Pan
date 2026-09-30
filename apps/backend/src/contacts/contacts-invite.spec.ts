import { ContactsService } from './contacts.service';

type Invite = {
  id: string;
  ownerUserId: string;
  name: string;
  displayName: string | null;
  code: string;
  expiresAt: Date;
  consumedAt: Date | null;
};

function setup(invite: Invite | null, openLink: { id: string } | null = null) {
  const prisma = {
    contactInvite: {
      findUnique: jest.fn().mockResolvedValue(invite),
      update: jest.fn().mockResolvedValue({}),
    },
    emergencyContact: {
      findFirst: jest.fn().mockResolvedValue(openLink),
      create: jest.fn().mockResolvedValue({ id: 'link-1' }),
    },
  };
  const service = new ContactsService(prisma as never, {} as never);
  return { service, prisma };
}

const future = new Date(Date.now() + 3600_000);
const base: Invite = {
  id: 'inv-1',
  ownerUserId: 'titular-1',
  name: 'Convidado',
  displayName: null,
  code: 'TESTE1',
  expiresAt: future,
  consumedAt: null,
};

describe('ContactsService.consumeInviteCode (PF2.P1)', () => {
  it('convite válido vira vínculo PENDENTE titular → novo usuário e é consumido', async () => {
    const { service, prisma } = setup(base);
    await expect(service.consumeInviteCode(' teste1 ', 'novo-1')).resolves.toBe(true);
    expect(prisma.contactInvite.findUnique).toHaveBeenCalledWith(expect.objectContaining({ where: { code: 'TESTE1' } }));
    expect(prisma.emergencyContact.create).toHaveBeenCalledWith(
      expect.objectContaining({
        data: { userId: 'titular-1', contactUserId: 'novo-1', displayName: 'Convidado' },
      }),
    );
    expect(prisma.contactInvite.update).toHaveBeenCalledWith({
      where: { id: 'inv-1' },
      data: { consumedAt: expect.any(Date), linkId: 'link-1' },
    });
  });

  it.each([
    ['inexistente', null],
    ['expirado', { ...base, expiresAt: new Date(Date.now() - 1000) }],
    ['já consumido', { ...base, consumedAt: new Date() }],
  ])('código %s não cria vínculo', async (_label, invite) => {
    const { service, prisma } = setup(invite as Invite | null);
    await expect(service.consumeInviteCode('TESTE1', 'novo-1')).resolves.toBe(false);
    expect(prisma.emergencyContact.create).not.toHaveBeenCalled();
    expect(prisma.contactInvite.update).not.toHaveBeenCalled();
  });

  it('titular não consome o próprio convite', async () => {
    const { service, prisma } = setup(base);
    await expect(service.consumeInviteCode('TESTE1', 'titular-1')).resolves.toBe(false);
    expect(prisma.emergencyContact.create).not.toHaveBeenCalled();
  });

  it('vínculo já aberto: consome o convite sem duplicar', async () => {
    const { service, prisma } = setup(base, { id: 'link-antigo' });
    await expect(service.consumeInviteCode('TESTE1', 'novo-1')).resolves.toBe(true);
    expect(prisma.emergencyContact.create).not.toHaveBeenCalled();
    expect(prisma.contactInvite.update).toHaveBeenCalledWith({
      where: { id: 'inv-1' },
      data: { consumedAt: expect.any(Date), linkId: null },
    });
  });
});
