import { BadRequestException, ForbiddenException, HttpException } from '@nestjs/common';
import { ContactsService, normalizeSearchName } from './contacts.service';

function setup(opts: { role?: string; recent?: number; exact?: unknown[]; similar?: unknown[] } = {}) {
  const prisma = {
    user: {
      findUnique: jest.fn().mockResolvedValue({ role: opts.role ?? 'TITULAR' }),
      findFirst: jest.fn(),
    },
    contactSearchLog: {
      count: jest.fn().mockResolvedValue(opts.recent ?? 0),
      create: jest.fn().mockResolvedValue({}),
    },
    auditLog: { create: jest.fn().mockResolvedValue({}) },
    $queryRaw: jest
      .fn()
      .mockResolvedValueOnce(opts.exact ?? [])
      .mockResolvedValueOnce(opts.similar ?? []),
  };
  return { service: new ContactsService(prisma as never, {} as never), prisma };
}

const row = (id: string, name: string) => ({
  id,
  name,
  city: 'Franca',
  cpf: '12345678901',
  phone: '16999990000',
  email: `${id}@teste`,
});

describe('ContactsService.search (PF3.P1)', () => {
  it('nome exato devolve só os exatos, sem consultar similaridade', async () => {
    const { service, prisma } = setup({ exact: [row('a', 'Maria Souza')] });
    await expect(service.search('t1', 'maria souza')).resolves.toEqual([
      { id: 'a', name: 'Maria Souza', city: 'Franca' },
    ]);
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(1);
    expect(prisma.contactSearchLog.create).toHaveBeenCalledWith({
      data: { ownerUserId: 't1', query: 'maria souza', resultCount: 1, source: 'LOCAL' },
    });
  });

  it('sem exato, cai na similaridade', async () => {
    const { service, prisma } = setup({ similar: [row('b', 'Mariana Souza'), row('c', 'Maria Sousa')] });
    const result = await service.search('t1', 'Maria Souza');
    expect(prisma.$queryRaw).toHaveBeenCalledTimes(2);
    expect(result.map((r) => ('id' in r ? r.id : null))).toEqual(['b', 'c']);
  });

  it('resultado nunca traz CPF, telefone ou e-mail', async () => {
    const { service } = setup({ exact: [row('a', 'Maria Souza')] });
    const [first] = await service.search('t1', 'Maria Souza');
    expect(Object.keys(first).sort()).toEqual(['city', 'id', 'name']);
  });

  it('terceira busca na janela de 15 min: 429 e nada é consultado', async () => {
    const { service, prisma } = setup({ recent: 2 });
    const error = await service.search('t1', 'Maria Souza').catch((e) => e);
    expect(error).toBeInstanceOf(HttpException);
    expect((error as HttpException).getStatus()).toBe(429);
    expect(prisma.$queryRaw).not.toHaveBeenCalled();
    expect(prisma.contactSearchLog.create).not.toHaveBeenCalled();
  });

  it('só titular busca', async () => {
    const { service } = setup({ role: 'CONTATO' });
    await expect(service.search('t1', 'Maria Souza')).rejects.toBeInstanceOf(ForbiddenException);
  });

  it('exige duas palavras ou cinco letras', () => {
    expect(() => normalizeSearchName('Ana')).toThrow(BadRequestException);
    expect(normalizeSearchName('  Ana   Lu ')).toBe('Ana Lu');
    expect(normalizeSearchName('Joana')).toBe('Joana');
  });

  it('preview só depois da escolha e registra a importação', async () => {
    const { service, prisma } = setup();
    prisma.user.findFirst.mockResolvedValue({ id: 'a', name: 'Maria', phone: '169', email: 'm@t' });
    await expect(service.searchPreview('t1', 'a')).resolves.toEqual({ id: 'a', name: 'Maria', phone: '169', email: 'm@t' });
    expect(prisma.auditLog.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ userId: 't1', action: 'CONTACT_DATA_IMPORTED', entityId: 'a' }),
    });
  });
});
