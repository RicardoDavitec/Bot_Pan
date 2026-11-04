export type PanicEventStatus = 'OPEN' | 'ACKNOWLEDGED' | 'CLOSED' | string;

export type PwaPanicEvent = {
  id: string;
  userId: string;
  createdAt: string;
  status: PanicEventStatus;
  eventType?: 'PANIC' | 'HEALTH' | string;
  /** RN-044: CAMOUFLAGE deve aparecer para quem responde. */
  triggerMode?: 'DEFAULT' | 'CAMOUFLAGE' | 'HEALTH' | string;
  latitude: number;
  longitude: number;
  accuracyM: number;
  capturedAt?: string;
  audioUrl?: string | null;
  user?: { id: string; name: string; email?: string };
};

export type PwaAckStatus = 'ACKNOWLEDGED' | 'REJECTED';

export type PwaNotificationStatusItem = {
  contactId: string;
  contactName: string;
  contactUserId: string | null;
  received: boolean;
  deliveryStatus?: 'DELIVERED' | 'PENDING' | 'FAILED';
  channels?: { sms: boolean; push: boolean };
  failureReason?: string | null;
  answer?: 'ACKNOWLEDGED' | 'REJECTED' | null;
  readAt: string | null;
};

export type PwaInvite = {
  id: string;
  name?: string;
  phone?: string;
  email?: string | null;
  displayName?: string | null;
  status?: string;
  user?: { id: string; name: string; city?: string | null };
  owner?: { id: string; name: string };
  userId?: string;
  invitedAt?: string;
};

export type PwaMyContact = {
  id: string;
  kind: 'LINK' | 'INVITE';
  status: 'PENDENTE' | 'ATIVO' | 'ENCERRADO' | 'CONVITE' | string;
  name: string;
  displayName?: string | null;
  phone: string;
  email?: string | null;
  invitedAt?: string | null;
  expiresAt?: string | null;
};

export type PwaSupportLink = {
  id: string;
  userId: string;
  user: { id: string; name: string };
};

export type GeoFix = {
  latitude: number;
  longitude: number;
  accuracyM: number;
  capturedAt: string;
  source: 'gps' | 'fallback';
  warning?: string;
};

/** Centro aproximado de Franca-SP — só quando GPS falha (PWA não bloqueia disparo). */
export const PWA_FALLBACK_GEO: Omit<GeoFix, 'capturedAt' | 'source' | 'warning'> = {
  latitude: -20.5386,
  longitude: -47.4008,
  accuracyM: 50000,
};
