import { backoffDelayS, canRetryStage, dueStages, emergencyNumberFor, resolveEscalationSlas } from './escalation-policy';
import { PanicEscalationWorkerService } from './panic-escalation.worker';

describe('S2.P6 — escada de escalonamento por SLA (SUG-039)', () => {
  const slas = { contactAckS: 90, operatorAckS: 180, maxAgeS: 3600 };

  it('antes do SLA do contato nada escala', () => {
    expect(dueStages(60, slas, new Set())).toEqual([]);
  });

  it('SLA do contato vencido: alarme ao operador', () => {
    expect(dueStages(95, slas, new Set())).toEqual(['OPERATOR_ALARM']);
  });

  it('SLA do operador vencido: orientar 190/192, sem repetir o que ja foi feito', () => {
    expect(dueStages(200, slas, new Set(['OPERATOR_ALARM']))).toEqual(['EMERGENCY_NUMBER']);
    expect(dueStages(200, slas, new Set(['OPERATOR_ALARM', 'EMERGENCY_NUMBER']))).toEqual([]);
  });

  it('evento velho (legado/teste) nao escala', () => {
    expect(dueStages(7200, slas, new Set())).toEqual([]);
  });

  it('backoff exponencial 2 * 2^n, ate 5 tentativas', () => {
    expect([0, 1, 2, 3].map(backoffDelayS)).toEqual([2, 4, 8, 16]);
    const last = new Date(1_000_000);
    expect(canRetryStage(1, last, 1_000_000 + 3_000)).toBe(false);
    expect(canRetryStage(1, last, 1_000_000 + 4_000)).toBe(true);
    expect(canRetryStage(5, last, 1_000_000 + 999_000)).toBe(false);
  });

  it('PANIC -> 190; HEALTH -> 192; operador nunca antes do contato', () => {
    expect(emergencyNumberFor('PANIC')).toBe('190');
    expect(emergencyNumberFor('HEALTH')).toBe('192');
    expect(resolveEscalationSlas(200).operatorAckS).toBeGreaterThanOrEqual(230);
  });
});

describe('S2.P6 — worker executa os estagios e grava panicEscalationLog', () => {
  function build(ageS: number, logs: Array<Record<string, unknown>> = [], accepted = 1) {
    const created: Array<Record<string, unknown>> = [];
    const prisma = {
      panicEvent: {
        findMany: jest.fn().mockResolvedValue([
          {
            id: 'ev',
            eventType: 'PANIC',
            createdAt: new Date(Date.now() - ageS * 1000),
            userId: 'titular',
            user: { name: 'Ana' },
          },
        ]),
      },
      panicEventAcknowledge: { count: jest.fn().mockResolvedValue(0), findMany: jest.fn().mockResolvedValue([]) },
      panicEscalationLog: {
        findFirst: jest.fn().mockResolvedValue({ id: 'sla' }),
        findMany: jest.fn().mockResolvedValue(logs),
        create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
          created.push(data);
          return data;
        }),
      },
      emergencyContact: { findMany: jest.fn().mockResolvedValue([{ contactUserId: 'irma' }]) },
      deviceToken: {
        findMany: jest.fn().mockResolvedValue([{ token: 'ExponentPushToken[x]', userId: 'op', platform: 'android' }]),
      },
    };
    const push = { sendEntries: jest.fn().mockResolvedValue(accepted) };
    const worker = new PanicEscalationWorkerService(prisma as never, {} as never, {} as never, push as never);
    return { worker, created, push };
  }

  const prevEnv = process.env.SLA_OPERATOR_ACK_S;
  afterEach(() => {
    process.env.SLA_OPERATOR_ACK_S = prevEnv;
  });

  it('aos 100 s: OPERATOR_ALARM com stage e slaSeconds', async () => {
    const { worker, created } = build(100);
    await worker.processPendingEscalations();
    expect(created).toEqual([
      expect.objectContaining({ channel: 'ESCALATION', stage: 'OPERATOR_ALARM', slaSeconds: 90, status: 'DONE' }),
    ]);
  });

  it('aos 200 s com alarme feito: EMERGENCY_NUMBER 190 com texto neutro ao titular', async () => {
    const { worker, created, push } = build(200, [{ stage: 'OPERATOR_ALARM', status: 'DONE', executedAt: new Date() }]);
    await worker.processPendingEscalations();
    expect(created).toEqual([
      expect.objectContaining({ stage: 'EMERGENCY_NUMBER', slaSeconds: 180, status: 'DONE' }),
    ]);
    expect((created[0].details as Record<string, unknown>).number).toBe('190');
    const entries = push.sendEntries.mock.calls[0][1] as Array<{ message: { title: string } }>;
    expect(entries[0].message.title).toContain('190');
  });

  it('push recusado grava FAILED (retentativa com backoff)', async () => {
    const { worker, created } = build(100, [], 0);
    await worker.processPendingEscalations();
    expect(created[0]).toMatchObject({ stage: 'OPERATOR_ALARM', status: 'FAILED', error: 'operator_push_failed' });
  });
});
