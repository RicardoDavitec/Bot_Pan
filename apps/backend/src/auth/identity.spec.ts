import { readFileSync } from 'fs';
import { join } from 'path';
import { BadRequestException } from '@nestjs/common';
import { assertMinimumIdentity, findUserByLoginIdentifier, optionalCpf, optionalEmail, parseLoginIdentifier } from './identity';

describe('S3.P3 — e-mail e CPF opcionais (SUG-012)', () => {
  it('normaliza opcionais: vazio vira null', () => {
    expect(optionalEmail('  Maria@Ex.COM ')).toBe('maria@ex.com');
    expect(optionalEmail('  ')).toBeNull();
    expect(optionalCpf('123.456.789-01')).toBe('12345678901');
    expect(optionalCpf(undefined)).toBeNull();
  });

  it('contato idoso sem e-mail e sem CPF, com celular: aceito', () => {
    expect(() => assertMinimumIdentity({ role: 'CONTATO', email: null, cpf: null, phone: '16999990000' })).not.toThrow();
  });

  it('titular sem CPF: recusado', () => {
    expect(() => assertMinimumIdentity({ role: 'TITULAR', email: 'a@b.c', cpf: null, phone: null })).toThrow(BadRequestException);
  });

  it('sem e-mail e sem telefone: recusado', () => {
    expect(() => assertMinimumIdentity({ role: 'CONTATO', email: null, cpf: '12345678901', phone: null })).toThrow(BadRequestException);
  });

  it('identificador de login: e-mail, CPF/celular, telefone fixo', () => {
    expect(parseLoginIdentifier('X@Y.com')).toEqual({ by: 'email', email: 'x@y.com' });
    expect(parseLoginIdentifier('123.456.789-01').by).toBe('cpf-or-phone');
    expect(parseLoginIdentifier('(16) 3333-4444')).toEqual({ by: 'phone', phone: '1633334444' });
    expect(parseLoginIdentifier('+55 16 99999-0000')).toEqual({ by: 'phone', phone: '16999990000' });
    expect(parseLoginIdentifier('abc').by).toBe('invalid');
  });

  it('telefone compartilhado por duas contas nao autentica; unico autentica', async () => {
    const prisma = {
      user: {
        findFirst: jest.fn(),
        findUnique: jest.fn().mockResolvedValue(null),
        findMany: jest.fn().mockResolvedValueOnce([{ id: 'a' }, { id: 'b' }]).mockResolvedValueOnce([{ id: 'a' }]),
      },
    };
    await expect(findUserByLoginIdentifier(prisma, '16999990000')).resolves.toBeNull();
    await expect(findUserByLoginIdentifier(prisma, '16999990000')).resolves.toEqual({ id: 'a' });
  });

  it('migration: unicidade parcial e CHECKs', () => {
    const sql = readFileSync(
      join(__dirname, '..', '..', 'prisma', 'migrations', '20261015140000_s3p3_optional_email_cpf', 'migration.sql'),
      'utf8',
    );
    expect(sql).toContain('lower("email")) WHERE "email" IS NOT NULL');
    expect(sql).toContain('user_titular_cpf_ck');
    expect(sql).toContain('user_email_or_phone_ck');
  });
});
