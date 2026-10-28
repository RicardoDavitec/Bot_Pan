/** Quem apertou o botao e o titular do evento nao recebem o alarme do proprio disparo. */
export function isSelfAlertRecipient(
  userId: string | null | undefined,
  ownerUserId: string,
  triggeredByUserId?: string | null,
): boolean {
  if (!userId) return false;
  if (userId === ownerUserId) return true;
  if (triggeredByUserId && userId === triggeredByUserId) return true;
  return false;
}

export function samePhone(left?: string | null, right?: string | null): boolean {
  const a = (left ?? '').replace(/\D/g, '');
  const b = (right ?? '').replace(/\D/g, '');
  return a.length >= 10 && a === b;
}
