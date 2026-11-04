export type LiveEvent = {
  id: string;
  publicCode?: string | null;
  userId: string;
  subEvent?: number;
  audioUrl?: string | null;
  locationTrail?: Array<{ latitude: number; longitude: number; capturedAt?: string; suspect?: boolean }> | null;
  eventType: 'PANIC' | 'HEALTH' | string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED' | string;
  triggerMode?: string;
  healthRiskProfile?: string;
  addressCity?: string;
  addressState?: string;
  latitude?: number;
  longitude?: number;
  capturedAt?: string;
  /** S1.P1: desvio do relógio do aparelho em segundos (positivo = adiantado). */
  clockSkewS?: number | null;
  /** S2.P1: visualizar e reconhecer sao eixos separados. */
  firstViewedAt?: string | null;
  acknowledgedAt?: string | null;
  /** S2.P4: origem do acionamento (imutavel); latitude/longitude sao a posicao corrente. */
  triggerLatitude?: number | null;
  triggerLongitude?: number | null;
  triggerAddressStreet?: string | null;
  triggerAddressCity?: string | null;
  triggerAddressState?: string | null;
  /** S4.P6: quem apertou (titular ou cuidador vinculado); userId e a vitima. */
  triggeredByUserId?: string | null;
  triggeredByRole?: string | null;
  createdAt: string;
  user?: { id: string; name: string; email: string; cpf: string } | null;
};

/** S1.P1 (SUG-001): mesma tolerância padrão do backend (`CLOCK_SKEW_TOLERANCE_S`). */
export const CLOCK_SKEW_WARN_S = 60;

/** S1.P7: código de contingência (AAMMDD + X + 4 base36) não tem dígito verificador. */
export function isContingencyCode(code: string | null | undefined): boolean {
  return typeof code === 'string' && /^\d{6}X[0-9A-Z]{4}$/.test(code);
}

export function clockSkewWarning(clockSkewS?: number | null): string | null {
  if (clockSkewS == null || Math.abs(clockSkewS) <= CLOCK_SKEW_WARN_S) return null;
  const minutes = Math.round(Math.abs(clockSkewS) / 60);
  const sentido = clockSkewS > 0 ? 'adiantado' : 'atrasado';
  return `Relógio do aparelho ${sentido} ~${minutes} min (${clockSkewS}s). Horário gravado = servidor.`;
}

/** S2.P1 (SUG-025): o operador ve os dois eixos; visualizado sem reconhecimento continua na fila. */
export function viewAckLabel(event: Pick<LiveEvent, 'firstViewedAt' | 'acknowledgedAt' | 'status'>): string | null {
  const hora = (iso: string) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  const visto = event.firstViewedAt ? `Visualizado ${hora(event.firstViewedAt)}` : 'Nao visualizado';
  if (event.acknowledgedAt) return `${visto} · Reconhecido ${hora(event.acknowledgedAt)}`;
  if (event.status === 'OPEN') return `${visto} · NAO RECONHECIDO`;
  return null;
}

export function eventTypeLabel(type: string) {
  if (type === 'HEALTH') return { label: 'Saúde', cls: 'badge-pending' };
  return { label: 'Pânico', cls: 'badge-error' };
}

/** RN-044: operador precisa ver camuflagem do titular. */
export function camouflageModeLabel(mode?: string | null): { label: string; cls: string } | null {
  if (mode !== 'CAMOUFLAGE') return null;
  return { label: 'Modo camuflado', cls: 'badge-pending' };
}

export function statusLabel(status: string) {
  if (status === 'OPEN') return { label: 'Aberto', cls: 'badge-error' };
  if (status === 'ACKNOWLEDGED') return { label: 'Em atendimento', cls: 'badge-pending' };
  if (status === 'RESOLVED') return { label: 'Resolvido', cls: 'badge-active' };
  if (status === 'CLOSED') return { label: 'Encerrado', cls: 'badge-active' };
  return { label: status, cls: '' };
}

export function canAdminAcknowledgeStatus(status: string) {
  return status === 'OPEN' || status === 'ACKNOWLEDGED';
}

export function urgencyClass(createdAt: string, status: string) {
  if (status !== 'OPEN') return 'urgency-muted';
  const ageMs = Date.now() - new Date(createdAt).getTime();
  const ageMin = ageMs / 60000;
  if (ageMin > 15) return 'urgency-high';
  if (ageMin >= 5) return 'urgency-medium';
  return 'urgency-low';
}

/** S2.P4 (SUG-031): texto da origem quando a vitima se deslocou; null se origem desconhecida ou igual. */
export function triggerOriginLabel(event: LiveEvent): string | null {
  if (event.triggerLatitude == null || event.triggerLongitude == null) return null;
  const moved =
    Math.abs(event.triggerLatitude - Number(event.latitude)) > 1e-5 ||
    Math.abs(event.triggerLongitude - Number(event.longitude)) > 1e-5;
  if (!moved) return null;
  const place = [event.triggerAddressStreet, event.triggerAddressCity].filter(Boolean).join(', ');
  const coords = `${event.triggerLatitude.toFixed(5)}, ${event.triggerLongitude.toFixed(5)}`;
  return place ? `${place} (${coords})` : coords;
}

/** S4.P6: aviso quando o alerta foi acionado por cuidador em nome do titular. */
export function triggeredByLabel(event: Pick<LiveEvent, 'triggeredByRole' | 'triggeredByUserId' | 'userId'>): string | null {
  if (!event.triggeredByUserId || event.triggeredByUserId === event.userId) return null;
  return event.triggeredByRole === 'CUIDADOR' ? 'Cuidador, em nome do titular' : 'Terceiro, em nome do titular';
}

/** S2.P7: reconciliacao so alarma evento OPEN recente que o stream perdeu; o resto entra calado. */
export const RECONCILE_ALARM_WINDOW_MS = 10 * 60_000;

export function shouldAlarmOnReconcile(event: { status: string; createdAt: string }, now = Date.now()): boolean {
  if (event.status !== 'OPEN') return false;
  const created = Date.parse(event.createdAt);
  return Number.isFinite(created) && now - created <= RECONCILE_ALARM_WINDOW_MS;
}
