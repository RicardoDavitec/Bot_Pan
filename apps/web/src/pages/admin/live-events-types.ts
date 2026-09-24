export type LiveEvent = {
  id: string;
  publicCode?: string | null;
  userId: string;
  subEvent?: number;
  audioUrl?: string | null;
  locationTrail?: Array<{ latitude: number; longitude: number; capturedAt?: string }> | null;
  eventType: 'PANIC' | 'HEALTH' | string;
  status: 'OPEN' | 'ACKNOWLEDGED' | 'RESOLVED' | string;
  triggerMode?: string;
  healthRiskProfile?: string;
  addressCity?: string;
  addressState?: string;
  latitude?: number;
  longitude?: number;
  capturedAt?: string;
  createdAt: string;
  user?: { id: string; name: string; email: string; cpf: string } | null;
};

export function eventTypeLabel(type: string) {
  if (type === 'HEALTH') return { label: 'Saúde', cls: 'badge-pending' };
  return { label: 'Pânico', cls: 'badge-error' };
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
