/**
 * S4.P9 (decisao PO 15/10/2026): o operador encerra o evento quando
 * - TENTATIVA_FRUSTRADA: tentou falar com todos do grupo (titular, contatos ATIVOS, cuidadores) e ninguem atendeu;
 * - CONTATO_EFETIVO: falou com o titular ou com alguem do grupo;
 * - INATIVIDADE: o evento esta sem atividade interativa ha `inactivityMinutes` (padrao 120).
 */
export type CloseReason = 'TENTATIVA_FRUSTRADA' | 'CONTATO_EFETIVO' | 'INATIVIDADE';
export type GroupRole = 'TITULAR' | 'CONTATO' | 'CUIDADOR';

export type GroupMember = {
  userId: string;
  role: GroupRole;
  name: string;
  phone: string | null;
  email: string | null;
};

export type AttemptLike = { targetUserId: string; outcome: 'ATENDEU' | 'NAO_ATENDEU' };

export type CloseEligibility = Record<CloseReason, boolean> & {
  pendingMembers: string[];
  inactiveForMinutes: number;
  inactivityMinutes: number;
};

export function closeEligibility(input: {
  group: GroupMember[];
  attempts: AttemptLike[];
  lastActivityAt: Date;
  inactivityMinutes: number;
  now?: Date;
}): CloseEligibility {
  const now = input.now ?? new Date();
  const answered = input.attempts.some((a) => a.outcome === 'ATENDEU');
  const tried = new Set(input.attempts.filter((a) => a.outcome === 'NAO_ATENDEU').map((a) => a.targetUserId));
  const pendingMembers = input.group.filter((m) => !tried.has(m.userId)).map((m) => m.userId);
  const inactiveForMinutes = Math.max(0, Math.floor((now.getTime() - input.lastActivityAt.getTime()) / 60_000));
  return {
    CONTATO_EFETIVO: answered,
    TENTATIVA_FRUSTRADA: !answered && input.group.length > 0 && pendingMembers.length === 0,
    INATIVIDADE: inactiveForMinutes >= input.inactivityMinutes,
    pendingMembers,
    inactiveForMinutes,
    inactivityMinutes: input.inactivityMinutes,
  };
}

export function latestActivity(dates: Array<Date | null | undefined>): Date {
  const times = dates.filter((d): d is Date => d instanceof Date).map((d) => d.getTime());
  return new Date(Math.max(...times));
}

const REASON_TEXT: Record<CloseReason, string> = {
  TENTATIVA_FRUSTRADA: 'a central tentou contato com o titular, os contatos e os cuidadores sem sucesso',
  CONTATO_EFETIVO: 'a central falou com o titular ou com alguém do grupo',
  INATIVIDADE: 'o alerta ficou sem atividade',
};

export function closeReasonText(reason: CloseReason): string {
  return REASON_TEXT[reason];
}

/** Titular recebe texto neutro (pode estar sob coacao); o grupo recebe o motivo e a orientacao de 190/192. */
export function closeMessage(input: {
  member: GroupMember;
  ownerName: string;
  publicCode: string | null;
  eventType: string;
  reason: CloseReason;
}): { sms: string; subject: string; email: string } {
  const code = input.publicCode ? ` ${input.publicCode}` : '';
  const emergency = input.eventType === 'HEALTH' ? '192 (SAMU)' : '190 (Polícia Militar)';
  if (input.member.role === 'TITULAR') {
    const sms = `Bot Pan: atendimento${code} encerrado pela central. Se precisar, acione de novo pelo app ou ligue ${emergency}.`;
    return { sms, subject: `Atendimento${code} encerrado`, email: `${sms}\n\nEsta é uma mensagem automática.` };
  }
  const why = closeReasonText(input.reason);
  const sms = `Bot Pan: o alerta${code} de ${input.ownerName} foi encerrado pela central (${why}). Se ainda houver risco, ligue ${emergency}.`;
  return {
    sms,
    subject: `Alerta${code} de ${input.ownerName} encerrado`,
    email: `${sms}\n\nVocê recebeu esta mensagem porque faz parte do grupo de apoio de ${input.ownerName} no Bot Pan.`,
  };
}
