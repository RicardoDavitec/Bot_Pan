import type { AlertData } from '@/contexts/AlertContext';
import type { PanicEventReceived } from '@/lib/api';

export type ReceivedEventType = 'PANIC' | 'HEALTH';

export function formatReceivedEventType(eventType?: ReceivedEventType): {
  label: string;
  shortLabel: string;
  icon: 'warning' | 'medkit';
  color: string;
} {
  if (eventType === 'HEALTH') {
    return {
      label: 'Emergencia de saude',
      shortLabel: 'Saude',
      icon: 'medkit',
      color: '#0d9488',
    };
  }

  return {
    label: 'Alerta de panico',
    shortLabel: 'Panico',
    icon: 'warning',
    color: '#c53030',
  };
}

export function formatReceivedAlertTitle(
  event: Pick<PanicEventReceived, 'user' | 'eventType' | 'triggerMode'>,
): string {
  const ownerName = event.user?.name ?? 'Pessoa';
  const type = formatReceivedEventType(event.eventType);
  const camo = event.triggerMode === 'CAMOUFLAGE' ? ' (modo camuflado)' : '';
  return `${ownerName} acionou ${type.label.toLowerCase()}${camo}`;
}

/** RN-044: selo curto para lista/detalhe do contato e cuidador. */
export function formatCamouflageBadge(
  triggerMode?: PanicEventReceived['triggerMode'],
): string | null {
  return triggerMode === 'CAMOUFLAGE' ? 'Modo camuflado' : null;
}

export function toAlertData(event: PanicEventReceived): AlertData {
  const addressParts = [
    event.addressStreet,
    event.addressNeighborhood,
    event.addressCity,
    event.addressState,
  ].filter(Boolean);

  return {
    eventId: event.id,
    ownerName: event.user?.name ?? 'Pessoa',
    latitude: event.latitude,
    longitude: event.longitude,
    address: addressParts.join(', ') || undefined,
  };
}

export function isOpenReceivedEvent(status: string): boolean {
  return status === 'OPEN';
}

export function formatReceivedEventStatus(status: string): {
  label: string;
  tone: 'open' | 'acknowledged' | 'closed';
} {
  if (status === 'OPEN') return { label: 'Aberto', tone: 'open' };
  if (status === 'ACKNOWLEDGED') return { label: 'Em atendimento', tone: 'acknowledged' };
  return { label: 'Fechado', tone: 'closed' };
}

export function receivedStatusColor(tone: 'open' | 'acknowledged' | 'closed'): string {
  if (tone === 'open') return '#c53030';
  if (tone === 'acknowledged') return '#005BBB';
  return '#2e7d32';
}
