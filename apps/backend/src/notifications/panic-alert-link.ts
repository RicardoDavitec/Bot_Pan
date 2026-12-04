/** URL publica do alerta. App Link Android: host + /alerta/<id>. */
export const PANIC_ALERT_PUBLIC_ORIGIN = 'https://panico.franca.sp.gov.br';

export function panicAlertPublicUrl(panicEventId: string): string {
  return `${PANIC_ALERT_PUBLIC_ORIGIN}/alerta/${panicEventId}`;
}

export function panicAlertSmsSuffix(panicEventId?: string | null): string {
  if (!panicEventId) return '';
  return ` Acesse: ${panicAlertPublicUrl(panicEventId)}`;
}
