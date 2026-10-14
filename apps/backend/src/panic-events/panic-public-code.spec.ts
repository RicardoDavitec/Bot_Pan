import {
  checkDigit,
  composePublicCode,
  contingencyPublicCode,
  isContingencyCode,
  yymmddPrefix,
} from './panic-event-code';
import { PanicEventsService } from './panic-events.service';

const P2002 = Object.assign(new Error('Unique constraint failed on public_code'), { code: 'P2002' });

function buildService(opts: { seq?: () => Promise<unknown>; createErrors?: unknown[] }) {
  const created: Record<string, unknown>[] = [];
  const errors = [...(opts.createErrors ?? [])];
  const prisma = {
    user: { findUnique: jest.fn().mockResolvedValue({ role: 'TITULAR', service: 'PANIC', accountStatus: 'ACTIVE' }) },
    device: { findFirst: jest.fn().mockResolvedValue(null) },
    emergencyContact: { findMany: jest.fn().mockResolvedValue([]) },
    panicEvent: {
      create: jest.fn(async ({ data }: { data: Record<string, unknown> }) => {
        const err = errors.shift();
        if (err) throw err;
        created.push(data);
        return { id: 'ev', status: 'OPEN', eventType: 'PANIC', ...data };
      }),
    },
    $queryRaw: jest.fn(opts.seq ?? (async () => [{ seq: 7 }])),
  };
  const audit = { create: jest.fn().mockResolvedValue({}) };
  const room = { seed: jest.fn().mockResolvedValue(undefined) };
  const service = new PanicEventsService(
    prisma as never,
    audit as never,
    { sendSms: jest.fn() } as never,
    {} as never,
    room as never,
  );
  return { service, prisma, created };
}

const DTO = { latitude: -20.5, longitude: -47.4, accuracyM: 10 } as never;

describe('S1.P7 — código público atômico (SUG-030)', () => {
  const prefix = yymmddPrefix();

  it('usa a sequência atômica do contador, com dígito módulo 11', async () => {
    const { service, created } = buildService({});
    await service.create('ta', DTO);
    expect(created[0].publicCode).toBe(composePublicCode(prefix, 7));
    const code = created[0].publicCode as string;
    expect(Number(code.charAt(10))).toBe(checkDigit(code.slice(0, 10)));
  });

  it('colisão P2002 retenta com contingência em vez de HTTP 500', async () => {
    const { service, prisma, created } = buildService({ createErrors: [P2002] });
    await service.create('ta', DTO);
    expect(prisma.panicEvent.create).toHaveBeenCalledTimes(2);
    expect(isContingencyCode(created[0].publicCode as string)).toBe(true);
  });

  it('seq acima de 9999 gera código de contingência (sem teto que recuse socorro)', async () => {
    const { service, created } = buildService({ seq: async () => [{ seq: 10_000 }] });
    await service.create('ta', DTO);
    expect(created[0].publicCode).toMatch(new RegExp(`^${prefix}X[0-9A-Z]{4}$`));
  });

  it('contador indisponível: evento criado com código de contingência', async () => {
    const { service, created } = buildService({ seq: async () => Promise.reject(new Error('relation does not exist')) });
    await service.create('ta', DTO);
    expect(isContingencyCode(created[0].publicCode as string)).toBe(true);
  });

  it('colisão em todas as tentativas: grava sem código, nunca perde o alerta', async () => {
    const { service, created } = buildService({ createErrors: [P2002, P2002, P2002] });
    await service.create('ta', DTO);
    expect(created).toHaveLength(1);
    expect(created[0].publicCode).toBeNull();
  });

  it('erro que não é colisão continua propagando', async () => {
    const { service } = buildService({ createErrors: [new Error('db down')] });
    await expect(service.create('ta', DTO)).rejects.toThrow('db down');
  });

  it('contingência: 11 caracteres, prefixo do dia e marcador X', () => {
    const code = contingencyPublicCode('261014');
    expect(code).toHaveLength(11);
    expect(isContingencyCode(code)).toBe(true);
    expect(isContingencyCode(composePublicCode('261014', 1))).toBe(false);
  });

  it('virada de dia segue America/Sao_Paulo', () => {
    expect(yymmddPrefix(new Date('2026-10-15T02:59:00Z'))).toBe('261014');
    expect(yymmddPrefix(new Date('2026-10-15T03:01:00Z'))).toBe('261015');
  });
});
