import type { AlertData } from '@/contexts/AlertContext';
import type { PanicEventReceived } from '@/lib/api';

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
