import { readFileSync } from 'fs';
import { join } from 'path';
import { AuditService } from './audit.service';
import { requestIdMiddleware } from '../common/middleware/request-id.middleware';

describe('S3.P5 — auditoria com origem da requisicao (SUG-024)', () => {
  function build() {
    const prisma = { auditLog: { create: jest.fn(async ({ data }: { data: unknown }) => data) } };
    return { service: new AuditService(prisma as never), prisma };
  }

  it('dentro de requisicao: grava ip, userAgent e requestId do middleware', async () => {
    const { service, prisma } = build();
    const req = {
      ip: '172.18.0.1',
      ips: ['200.10.10.10'],
      header: (name: string) => (name === 'x-request-id' ? 'req-abc' : undefined),
      headers: { 'user-agent': 'okhttp/4.12' },
    };
    await new Promise<void>((resolve, reject) => {
      requestIdMiddleware(req as never, {} as never, () => {
        service.create('u1', { action: 'X', entityType: 'USER' }).then(() => resolve(), reject);
      });
    });
    expect(prisma.auditLog.create.mock.calls[0][0].data).toMatchObject({
      userId: 'u1',
      ip: '200.10.10.10',
      userAgent: 'okhttp/4.12',
      requestId: 'req-abc',
    });
  });

  it('fora de requisicao (worker): sem origem, sem erro', async () => {
    const { service, prisma } = build();
    await service.create('u1', { action: 'X', entityType: 'USER' });
    const data = prisma.auditLog.create.mock.calls[0][0].data as Record<string, unknown>;
    expect(data.ip).toBeUndefined();
    expect(data.requestId).toBeUndefined();
  });

  it('toda escrita direta em auditLog propaga auditOrigin()', () => {
    for (const file of ['contacts/contacts.service.ts', 'auth/auth.service.ts', 'auth/password-recovery.service.ts', 'audit/audit.service.ts']) {
      const source = readFileSync(join(__dirname, '..', file), 'utf8');
      const writes = source.split(/auditLog\s*\.create\(/).length - 1;
      const withOrigin = source.split('...auditOrigin()').length - 1;
      expect({ file, writes }).toEqual({ file, writes: withOrigin });
    }
  });
});
