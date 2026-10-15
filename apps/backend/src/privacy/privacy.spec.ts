import { consentFields } from './consent';
import { DataRetentionWorkerService, searchLogRetentionDays } from './data-retention.worker';
import { requestOrigin } from '../common/request-origin';

describe('S3.P4 — consentimento e retencao (SUG-022/023)', () => {
  const now = new Date('2026-10-15T12:00:00Z');

  it('aceite declarado grava versao, data e IP', () => {
    expect(consentFields('2026-10', null, '10.0.0.1', now)).toEqual({
      consentVersion: '2026-10',
      consentAt: now,
      consentIp: '10.0.0.1',
    });
  });

  it('mesma versao ja aceita nao regrava; versao nova regrava', () => {
    expect(consentFields('2026-10', { consentVersion: '2026-10' }, 'x', now)).toBeNull();
    expect(consentFields('2026-11', { consentVersion: '2026-10' }, 'x', now)?.consentVersion).toBe('2026-11');
  });

  it('cliente antigo sem consentVersion nao grava nada', () => {
    expect(consentFields(undefined, null, 'x', now)).toBeNull();
  });

  it('expurgo de ContactSearchLog usa SEARCH_LOG_RETENTION_DAYS (padrao 90)', async () => {
    delete process.env.SEARCH_LOG_RETENTION_DAYS;
    expect(searchLogRetentionDays()).toBe(90);
    const prisma = { contactSearchLog: { deleteMany: jest.fn().mockResolvedValue({ count: 3 }) } };
    const worker = new DataRetentionWorkerService(prisma as never);
    await expect(worker.purgeSearchLogs(now)).resolves.toBe(3);
    const limit = prisma.contactSearchLog.deleteMany.mock.calls[0][0].where.createdAt.lt as Date;
    expect(now.getTime() - limit.getTime()).toBe(90 * 86_400_000);
  });

  it('origem da requisicao: ip do proxy, user-agent truncado, requestId', () => {
    const origin = requestOrigin({
      ips: ['200.1.1.1'],
      ip: '172.18.0.1',
      requestId: 'r1',
      headers: { 'user-agent': 'x'.repeat(500) },
    });
    expect(origin.ip).toBe('200.1.1.1');
    expect(origin.userAgent).toHaveLength(300);
    expect(origin.requestId).toBe('r1');
    expect(requestOrigin(undefined)).toEqual({ ip: null, userAgent: null, requestId: null });
  });
});
