/** RN-INT-06 / I5.P1 — só PSTN da CRU. Nunca Twilio. */
export function buildSamuPstnHref(pstn?: string | null): string {
  const digits = (pstn ?? '192').replace(/\D/g, '') || '192';
  return `tel:${digits}`;
}
