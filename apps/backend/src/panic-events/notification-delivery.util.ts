/** S2.P2 (SUG-026): status de entrega por contato derivado de `panicNotificationLog`, nunca literal. */

export type DeliveryLog = {
  targetUserId: string | null;
  targetContactId: string | null;
  attemptType: string | null;
  success: boolean;
  error: string | null;
};

export type DeliveryStatus = 'DELIVERED' | 'PENDING' | 'FAILED';

export type ContactDelivery = {
  channels: { sms: boolean; push: boolean };
  deliveryStatus: DeliveryStatus;
  failureReason: string | null;
};

const PUSH_TYPES = new Set(['EXPO_RESPONSE', 'EXPO_REMINDER']);

/**
 * Push conta como entregue quando o Expo aceitou o envio e o recibo não voltou com erro (o worker
 * de recibos reescreve `success`). Leitura confirmada também prova entrega.
 */
export function deriveContactDelivery(
  logs: DeliveryLog[],
  contact: { contactId: string; contactUserId: string | null },
  readAt: Date | null,
): ContactDelivery {
  const mine = logs.filter(
    (l) =>
      l.targetContactId === contact.contactId ||
      (contact.contactUserId !== null && l.targetUserId === contact.contactUserId),
  );
  const sms = mine.some((l) => l.attemptType === 'SMS_IMMEDIATE' && l.success);
  const push = mine.some((l) => PUSH_TYPES.has(l.attemptType ?? '') && l.success);
  const delivered = sms || push || readAt !== null;
  const attempts = mine.filter((l) => l.attemptType !== 'READ_RECEIPT');

  if (delivered) return { channels: { sms, push }, deliveryStatus: 'DELIVERED', failureReason: null };
  if (attempts.length === 0) return { channels: { sms, push }, deliveryStatus: 'PENDING', failureReason: null };
  const failed = attempts.find((l) => !l.success);
  return {
    channels: { sms, push },
    deliveryStatus: failed ? 'FAILED' : 'PENDING',
    failureReason: failed ? (failed.error ?? 'unknown') : null,
  };
}
