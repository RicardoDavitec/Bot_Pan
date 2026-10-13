import { ConflictException, HttpException } from '@nestjs/common';
import { CONTACT_ERROR, CONTACT_SEARCH_MAX_PER_WINDOW, ContactsService } from './contacts.service';

/**
 * S0.P4 (SUG-035): a quota de busca não pode impedir convite nem vínculo;
 * erros do fluxo "Adicionar contato" têm códigos distintos; três contatos inseríveis.
 */
function setup(opts: { recent?: number; openLink?: boolean } = {}) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({ name: 'Titular', role: 'TITULAR' }),
      findFirst: jest.fn().mockResolvedValue(null),
    },
    contactSearchLog: {
      count: jest.fn().mockResolvedValue(opts.recent ?? 0),
      create: jest.fn().mockResolvedValue({}),
    },
    emergencyContact: {
      findFirst: jest.fn().mockResolvedValue(opts.openLink ? { id: 'link-0' } : null),
      create: jest.fn().mockResolvedValue({ id: 'link-1', status: 'PENDENTE', contactUser: { phone: null } }),
    },
    contactInvite: {
      findFirst: jest.fn().mockResolvedValue(null),
      create: jest.fn().mockImplementation(({ data }) => Promise.resolve({ id: 'inv-1', ...data })),
    },
    auditLog: { create: jest.fn().mockResolvedValue({}) },
    $queryRaw: jest.fn().mockResolvedValue([]),
  };
  const messages = {
    publicOrigin: () => 'https://painel.test',
    sendSms: jest.fn().mockResolvedValue({ ok: true }),
    sendEmail: jest.fn().mockResolvedValue({ ok: true }),
  };
  return { service: new ContactsService(prisma as never, messages as never), prisma, messages };
}

const inviteDto = { name: 'Maria Souza', phone: '(16) 99999-0000' };

describe('ContactsService quota x vínculo (S0.P4)', () => {
  it('quota esgotada: 429 com código SEARCH_QUOTA_EXCEEDED', async () => {
    const { service } = setup({ recent: CONTACT_SEARCH_MAX_PER_WINDOW });
    const error = await service.search('t1', 'Maria Souza').catch((e) => e);
    expect(error).toBeInstanceOf(HttpException);
    expect(error.getStatus()).toBe(429);
    expect(error.getResponse()).toMatchObject({ code: CONTACT_ERROR.SEARCH_QUOTA_EXCEEDED });
  });

  it('quota esgotada não impede convite por entrada manual', async () => {
    const { service, prisma } = setup({ recent: CONTACT_SEARCH_MAX_PER_WINDOW });
    await expect(service.invite('t1', inviteDto)).resolves.toEqual({
      message: expect.stringContaining('Convite enviado'),
    });
    expect(prisma.contactInvite.create).toHaveBeenCalledTimes(1);
  });

  it('quota esgotada não impede vínculo direto (pessoa achada antes)', async () => {
    const { service, prisma } = setup({ recent: CONTACT_SEARCH_MAX_PER_WINDOW });
    prisma.user.findFirst.mockResolvedValue({ id: 'u-2', phone: '16999990000' });
    await expect(service.create('t1', { contactUserId: 'u-2' } as never)).resolves.toBeTruthy();
    expect(prisma.emergencyContact.create).toHaveBeenCalledTimes(1);
  });

  it('três contatos inseríveis em sequência, mesmo com quota esgotada', async () => {
    const { service, prisma } = setup({ recent: CONTACT_SEARCH_MAX_PER_WINDOW });
    for (const name of ['Contato Um', 'Contato Dois', 'Contato Três']) {
      await expect(service.invite('t1', { ...inviteDto, name })).resolves.toEqual({
        message: expect.stringContaining('Convite enviado'),
      });
    }
    expect(prisma.contactInvite.create).toHaveBeenCalledTimes(3);
  });

  it('códigos distintos: vínculo duplicado é 409 CONTACT_ALREADY_LINKED', async () => {
    const { service, prisma } = setup({ openLink: true });
    prisma.user.findFirst.mockResolvedValue({ id: 'u-2', phone: '16999990000' });
    const error = await service.create('t1', { contactUserId: 'u-2' } as never).catch((e) => e);
    expect(error).toBeInstanceOf(ConflictException);
    expect(error.getStatus()).toBe(409);
    expect(error.getResponse()).toMatchObject({ code: CONTACT_ERROR.CONTACT_ALREADY_LINKED });
  });

  it('códigos distintos: auto-vínculo é 400 CONTACT_SELF', async () => {
    const { service, prisma } = setup();
    prisma.user.findFirst.mockResolvedValue({ id: 't1', phone: '16999990000' });
    const error = await service.create('t1', { contactUserId: 't1' } as never).catch((e) => e);
    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({ code: CONTACT_ERROR.CONTACT_SELF });
  });

  it('códigos distintos: nome curto é 400 SEARCH_NAME_TOO_SHORT', async () => {
    const { service } = setup();
    const error = await service.search('t1', 'Ana').catch((e) => e);
    expect(error.getStatus()).toBe(400);
    expect(error.getResponse()).toMatchObject({ code: CONTACT_ERROR.SEARCH_NAME_TOO_SHORT });
  });
});
