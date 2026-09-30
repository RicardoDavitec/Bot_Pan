/** Mapeia o perfil Bot_Pan para `authorKind` do SAMU (USR/CNT/OPR). */
export function resolveBotPanSosAuthorKind(input: {
  role: string;
  /** Pedido feito em nome de outro titular (vínculo de contato ou cuidador). */
  onBehalfOfOther?: boolean;
}): 'USER' | 'CONTACT' | 'OPERATOR' {
  if (input.role === 'OPERADOR' || input.role === 'ADMIN_MASTER') return 'OPERATOR';
  if (input.onBehalfOfOther) return 'CONTACT';
  if (input.role === 'CUIDADOR' || input.role === 'CONTATO') return 'CONTACT';
  return 'USER';
}

export function resolveSosEventType(raw?: string | null): 'PANIC' | 'HEALTH' {
  const t = (raw ?? '').toUpperCase();
  if (t.includes('HEALTH') || t.includes('SAUDE')) return 'HEALTH';
  return 'PANIC';
}

export function clampEventTypeToService(
  service: string | null | undefined,
  hinted: 'PANIC' | 'HEALTH',
): 'PANIC' | 'HEALTH' {
  if (service === 'BOTH') return hinted;
  if (service === 'HEALTH') return 'HEALTH';
  return 'PANIC';
}

export function patientServiceForSos(service?: string | null): 'PANIC' | 'HEALTH' | 'BOTH' {
  if (service === 'HEALTH' || service === 'BOTH') return service;
  return 'PANIC';
}

export type SamuSosResponse = {
  attendanceId: string;
  protocolCode: string;
  reusedEventId?: string | null;
};

export function parseSamuSosResponse(input: unknown): SamuSosResponse | null {
  if (!input || typeof input !== 'object') return null;
  const row = input as Record<string, unknown>;
  if (typeof row.attendanceId !== 'string' || !row.attendanceId.trim()) return null;
  if (typeof row.protocolCode !== 'string' || !row.protocolCode.trim()) return null;
  return {
    attendanceId: row.attendanceId.trim(),
    protocolCode: row.protocolCode.trim(),
    reusedEventId: typeof row.reusedEventId === 'string' ? row.reusedEventId : null,
  };
}

export function formatUserAddress(user: {
  street?: string | null;
  number?: string | null;
  neighborhood?: string | null;
  city?: string | null;
  state?: string | null;
}): string | undefined {
  const line = [user.street, user.number].filter((p) => (p ?? '').trim()).join(', ');
  const rest = [user.neighborhood, user.city, user.state].filter((p) => (p ?? '').trim()).join(' / ');
  const out = [line, rest].filter(Boolean).join(' — ');
  return out.trim() || undefined;
}
