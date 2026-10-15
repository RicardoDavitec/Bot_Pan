import { BadRequestException } from '@nestjs/common';
import { ValidationPipe } from '@nestjs/common';
import { closeEligibility, closeMessage, type GroupMember } from './operator-close.rules';
import { OperatorCloseService } from './operator-close.service';
import { OperatorCloseDto } from './dto/operator-close.dto';

const NOW = new Date('2026-10-15T15:00:00Z');
const minutesAgo = (m: number) => new Date(NOW.getTime() - m * 60_000);
const GROUP: GroupMember[] = [
  { userId: 'tit', role: 'TITULAR', name: 'Ana', phone: '16999990000', email: 'ana@x.br' },
  { userId: 'c1', role: 'CONTATO', name: 'Bia', phone: '16999990001', email: 'bia@x.br' },
  { userId: 'cu', role: 'CUIDADOR', name: 'Caio', phone: '16999990002', email: null },
];

describe('S4.P9 — regras de encerramento pelo operador', () => {
  it('tentativa frustrada exige NAO_ATENDEU de todos do grupo', () => {
    const partial = closeEligibility({ group: GROUP, attempts: [{ targetUserId: 'tit', outcome: 'NAO_ATENDEU' }], lastActivityAt: NOW, inactivityMinutes: 120, now: NOW });
    expect(partial.TENTATIVA_FRUSTRADA).toBe(false);
    expect(partial.pendingMembers).toEqual(['c1', 'cu']);
    const all = closeEligibility({
      group: GROUP,
      attempts: GROUP.map((m) => ({ targetUserId: m.userId, outcome: 'NAO_ATENDEU' as const })),
      lastActivityAt: NOW,
      inactivityMinutes: 120,
      now: NOW,
    });
    expect(all.TENTATIVA_FRUSTRADA).toBe(true);
    expect(all.CONTATO_EFETIVO).toBe(false);
  });

  it('um ATENDEU libera contato efetivo e bloqueia tentativa frustrada', () => {
    const e = closeEligibility({
      group: GROUP,
      attempts: [...GROUP.map((m) => ({ targetUserId: m.userId, outcome: 'NAO_ATENDEU' as const })), { targetUserId: 'c1', outcome: 'ATENDEU' }],
      lastActivityAt: NOW,
      inactivityMinutes: 120,
      now: NOW,
    });
    expect(e.CONTATO_EFETIVO).toBe(true);
    expect(e.TENTATIVA_FRUSTRADA).toBe(false);
  });

  it('inatividade so a partir de 2 h (configuravel)', () => {
    expect(closeEligibility({ group: GROUP, attempts: [], lastActivityAt: minutesAgo(119), inactivityMinutes: 120, now: NOW }).INATIVIDADE).toBe(false);
    expect(closeEligibility({ group: GROUP, attempts: [], lastActivityAt: minutesAgo(120), inactivityMinutes: 120, now: NOW }).INATIVIDADE).toBe(true);
  });

  it('titular recebe texto neutro; grupo recebe motivo e 190/192', () => {
    const base = { ownerName: 'Ana', publicCode: '2610150001-7', eventType: 'HEALTH', reason: 'INATIVIDADE' as const };
    const tit = closeMessage({ ...base, member: GROUP[0] });
    expect(tit.sms).not.toMatch(/Ana|inatividade|sem atividade/i);
    expect(tit.sms).toContain('192');
    const contato = closeMessage({ ...base, member: GROUP[1] });
    expect(contato.sms).toContain('Ana');
    expect(contato.sms).toContain('sem atividade');
  });

  it('motivo aceita termos em portugues (RN-039)', async () => {
    const pipe = new ValidationPipe({ transform: true, whitelist: true });
    await expect(pipe.transform({ reason: 'ninguém atendeu' }, { type: 'body', metatype: OperatorCloseDto })).resolves.toMatchObject({
      reason: 'TENTATIVA_FRUSTRADA',
    });
  });
});

describe('S4.P9 — OperatorCloseService.close', () => {
  function build(opts: { attempts: Array<{ targetUserId: string; outcome: 'ATENDEU' | 'NAO_ATENDEU' }>; lastActivity: Date }) {
    const ev = {
      id: 'ev',
      userId: 'tit',
      status: 'ACKNOWLEDGED',
      eventType: 'PANIC',
      publicCode: '2610150001-7',
      createdAt: opts.lastActivity,
      capturedAt: opts.lastActivity,
      user: { id: 'tit', name: 'Ana', phone: '16999990000', email: 'ana@x.br' },
    };
    const prisma = {
      panicEvent: { findUnique: jest.fn().mockResolvedValue(ev), update: jest.fn().mockResolvedValue({}) },
      emergencyContact: { findMany: jest.fn().mockResolvedValue([{ contactUser: { id: 'c1', name: 'Bia', phone: '16999990001', email: 'bia@x.br' } }]) },
      caregiverHealthUser: { findMany: jest.fn().mockResolvedValue([{ caregiverProfile: { user: { id: 'cu', name: 'Caio', phone: '16999990002', email: null } } }]) },
      panicEventContactAttempt: { findMany: jest.fn().mockResolvedValue(opts.attempts) },
      panicEventRoomMessage: { findFirst: jest.fn().mockResolvedValue(null) },
      panicEventAcknowledge: { findFirst: jest.fn().mockResolvedValue(null) },
      panicEventReadReceipt: { findFirst: jest.fn().mockResolvedValue(null) },
    };
    const audit = { create: jest.fn().mockResolvedValue({}) };
    const messages = { sendSms: jest.fn().mockResolvedValue({ ok: true }), sendEmail: jest.fn().mockResolvedValue({ ok: true }) };
    const settings = { read: () => ({ operatorCloseInactivityMinutes: 120 }) };
    const panicEvents = { publishLive: jest.fn().mockResolvedValue(null) };
    const service = new OperatorCloseService(prisma as never, audit as never, messages as never, settings as never, panicEvents as never);
    return { service, prisma, audit, messages, panicEvents };
  }

  it('encerra por contato efetivo, avisa todo o grupo por SMS e e-mail e audita', async () => {
    const { service, prisma, audit, messages, panicEvents } = build({ attempts: [{ targetUserId: 'c1', outcome: 'ATENDEU' }], lastActivity: new Date() });
    const out = await service.close('op', 'ev', { reason: 'CONTATO_EFETIVO', note: 'Bia confirmou que Ana esta bem' });
    expect(prisma.panicEvent.update).toHaveBeenCalledWith(expect.objectContaining({
      data: expect.objectContaining({ status: 'CLOSED', closedById: 'op', closeReason: 'CONTATO_EFETIVO' }),
    }));
    expect(messages.sendSms).toHaveBeenCalledTimes(3);
    expect(messages.sendEmail).toHaveBeenCalledTimes(3);
    expect(out.notified.map((n) => n.userId)).toEqual(['tit', 'c1', 'cu']);
    expect(audit.create).toHaveBeenCalledWith('op', expect.objectContaining({ action: 'panic_event_closed_by_operator' }));
    expect(panicEvents.publishLive).toHaveBeenCalledWith('ev');
  });

  it('recusa tentativa frustrada com gente do grupo sem tentativa e nao avisa ninguem', async () => {
    const { service, prisma, messages } = build({ attempts: [{ targetUserId: 'tit', outcome: 'NAO_ATENDEU' }], lastActivity: new Date() });
    await expect(service.close('op', 'ev', { reason: 'TENTATIVA_FRUSTRADA' })).rejects.toBeInstanceOf(BadRequestException);
    expect(prisma.panicEvent.update).not.toHaveBeenCalled();
    expect(messages.sendSms).not.toHaveBeenCalled();
  });

  it('recusa inatividade com atividade recente; aceita apos 2 h', async () => {
    const recent = build({ attempts: [], lastActivity: new Date(Date.now() - 30 * 60_000) });
    await expect(recent.service.close('op', 'ev', { reason: 'INATIVIDADE' })).rejects.toThrow(/120 min/);
    const old = build({ attempts: [], lastActivity: new Date(Date.now() - 121 * 60_000) });
    await expect(old.service.close('op', 'ev', { reason: 'INATIVIDADE' })).resolves.toMatchObject({ status: 'CLOSED' });
  });
});
