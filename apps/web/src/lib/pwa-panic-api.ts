import type { ApiClient } from './api-client';
import type {
  GeoFix,
  PwaAckStatus,
  PwaInvite,
  PwaMyContact,
  PwaNotificationStatusItem,
  PwaPanicEvent,
  PwaSupportLink,
} from './pwa-panic-types';

export function findOpenOwnEvent(events: PwaPanicEvent[]): PwaPanicEvent | null {
  return events.find((e) => e.status === 'OPEN' || e.status === 'ACKNOWLEDGED') ?? null;
}

export async function listOwnPanicEvents(api: ApiClient): Promise<PwaPanicEvent[]> {
  return api.request<PwaPanicEvent[]>('/panic-events');
}

export type PwaTriggerMode = 'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH';
export type PwaEventType = 'PANIC' | 'HEALTH';

/** Espelha o APK: HEALTH/BOTH → evento HEALTH; só PANIC → PANIC (F2.S109.P1). */
export function resolvePwaAlertKind(
  service?: string | null,
): { eventType: PwaEventType; healthUi: boolean } {
  const healthUi = service === 'HEALTH' || service === 'BOTH';
  return { eventType: healthUi ? 'HEALTH' : 'PANIC', healthUi };
}

export async function createPanicEvent(
  api: ApiClient,
  geo: GeoFix,
    opts?: {
      triggerMode?: PwaTriggerMode;
      eventType?: PwaEventType;
      audioDurationS?: number;
    },
  ): Promise<PwaPanicEvent> {
    return api.request<PwaPanicEvent>('/panic-events', {
      method: 'POST',
      body: JSON.stringify({
        latitude: geo.latitude,
        longitude: geo.longitude,
        accuracyM: geo.accuracyM,
        capturedAt: geo.capturedAt,
        eventType: opts?.eventType ?? 'PANIC',
        triggerMode: opts?.triggerMode ?? 'DEFAULT',
        audioDurationS: opts?.audioDurationS,
        deviceIdentifier: 'pwa-web',
      }),
    });
}

export async function closePanicEvent(api: ApiClient, id: string): Promise<PwaPanicEvent> {
  return api.request<PwaPanicEvent>(`/panic-events/${id}/close`, { method: 'PATCH' });
}

export async function getNotificationStatus(
  api: ApiClient,
  id: string,
): Promise<PwaNotificationStatusItem[]> {
  return api.request<PwaNotificationStatusItem[]>(`/panic-events/${id}/notification-status`);
}

export async function getPanicEvent(api: ApiClient, id: string): Promise<PwaPanicEvent> {
  return api.request<PwaPanicEvent>(`/panic-events/${id}`);
}

export async function getReceivedEvent(api: ApiClient, id: string): Promise<PwaPanicEvent> {
  return api.request<PwaPanicEvent>(`/panic-events/received/${id}`);
}

export async function createPanicSubEvent(
  api: ApiClient,
  id: string,
  geo: GeoFix,
): Promise<PwaPanicEvent> {
  return api.request<PwaPanicEvent>(`/panic-events/${id}/sub-event`, {
    method: 'POST',
    body: JSON.stringify({
      latitude: geo.latitude,
      longitude: geo.longitude,
      accuracyM: geo.accuracyM,
      capturedAt: geo.capturedAt,
    }),
  });
}

export async function listReceivedEvents(api: ApiClient): Promise<PwaPanicEvent[]> {
  return api.request<PwaPanicEvent[]>('/panic-events/received?limit=30');
}

export async function acknowledgeAlert(
  api: ApiClient,
  id: string,
  status: PwaAckStatus,
): Promise<unknown> {
  return api.request(`/panic-events/${id}/acknowledge-alert`, {
    method: 'POST',
    body: JSON.stringify({ status }),
  });
}

/** RN-009: marca leitura do alerta recebido (best-effort). */
export async function markReceivedRead(api: ApiClient, id: string): Promise<boolean> {
  try {
    await api.request(`/panic-events/${id}/read`, { method: 'POST' });
    return true;
  } catch {
    return false;
  }
}

export type PwaRoomSummary = {
  id: string;
  status: string;
  eventType: string;
  createdAt: string;
  titularName: string;
  roomOpenedAt?: string | null;
};

export async function listPanicRooms(api: ApiClient): Promise<PwaRoomSummary[]> {
  return api.request<PwaRoomSummary[]>('/panic-events/rooms');
}

export async function openPanicRoom(api: ApiClient, id: string): Promise<unknown> {
  return api.request(`/panic-events/${id}/room/open`, { method: 'POST' });
}

/** Upload best-effort; falha não cancela o evento (S2.P2). */
export async function uploadPanicAudio(
  api: ApiClient,
  eventId: string,
  blob: Blob,
): Promise<boolean> {
  try {
    const form = new FormData();
    form.append('audio', blob, 'pwa-alert.webm');
    await api.request(`/panic-events/${eventId}/audio`, {
      method: 'POST',
      body: form,
    });
    return true;
  } catch {
    return false;
  }
}

export async function listMyInvites(api: ApiClient): Promise<PwaInvite[]> {
  return api.request<PwaInvite[]>('/contacts/my-invites');
}

export async function acceptInvite(api: ApiClient, id: string): Promise<unknown> {
  return api.request(`/contacts/invites/${id}/accept`, { method: 'POST' });
}

export async function declineInvite(api: ApiClient, id: string): Promise<unknown> {
  return api.request(`/contacts/invites/${id}/decline`, {
    method: 'POST',
    body: JSON.stringify({ reason: 'Recusado pela PWA' }),
  });
}

export async function inviteContact(
  api: ApiClient,
  payload: { name: string; phone: string; email?: string },
): Promise<unknown> {
  return api.request('/contacts/invite', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function listMyContacts(api: ApiClient): Promise<PwaMyContact[]> {
  return api.request<PwaMyContact[]>('/contacts');
}

export async function resendContactInvite(api: ApiClient, id: string): Promise<unknown> {
  return api.request(`/contacts/invite/${id}/resend`, { method: 'POST' });
}

export async function deleteContact(
  api: ApiClient,
  id: string,
  reason = 'Removido pela PWA',
): Promise<unknown> {
  return api.request(`/contacts/${id}`, {
    method: 'DELETE',
    body: JSON.stringify({ reason }),
  });
}

export async function listSupportLinks(api: ApiClient): Promise<PwaSupportLink[]> {
  return api.request<PwaSupportLink[]>('/contacts/supporting');
}

export async function leaveSupportLink(
  api: ApiClient,
  id: string,
  justification: string,
): Promise<unknown> {
  return api.request(`/contacts/supporting/${id}/leave`, {
    method: 'POST',
    body: JSON.stringify({ justification }),
  });
}

export async function retireContactRole(
  api: ApiClient,
  justification: string,
): Promise<unknown> {
  return api.request('/contacts/supporting/retire', {
    method: 'POST',
    body: JSON.stringify({ justification }),
  });
}
