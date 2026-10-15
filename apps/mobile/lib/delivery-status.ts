/**
 * S2.P2 (SUG-026): textos de entrega por contato a partir do status real do backend.
 * Sem dependência de React Native (testável em Node).
 */
export type DeliveryItem = {
  received?: boolean;
  deliveryStatus?: 'DELIVERED' | 'PENDING' | 'FAILED' | string;
  channels?: { sms: boolean; push: boolean };
  failureReason?: string | null;
};

/** Backend antigo (só `received`) continua funcionando. */
export function deliveryOf(item: DeliveryItem): 'DELIVERED' | 'PENDING' | 'FAILED' {
  if (item.deliveryStatus === 'DELIVERED' || item.deliveryStatus === 'PENDING' || item.deliveryStatus === 'FAILED') {
    return item.deliveryStatus;
  }
  return item.received ? 'DELIVERED' : 'PENDING';
}

export function deliveryLine(item: DeliveryItem, contactName: string): string {
  const status = deliveryOf(item);
  if (status === 'DELIVERED') {
    const via = [item.channels?.push ? 'app' : null, item.channels?.sms ? 'SMS' : null].filter(Boolean).join(' e ');
    return via ? `✓ Avisado por ${via}` : '✓ Avisado';
  }
  if (status === 'PENDING') return 'Enviando aviso...';
  return `✗ Nao conseguimos avisar ${contactName}`;
}

/** Ninguém foi avisado: a vítima precisa saber agora e ter o atalho para ligar. */
export function nobodyReached(items: DeliveryItem[]): boolean {
  return items.length > 0 && items.every((i) => deliveryOf(i) === 'FAILED');
}

export function emergencyNumber(eventType: string | null | undefined): '190' | '192' {
  return eventType === 'HEALTH' ? '192' : '190';
}
