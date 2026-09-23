/** Código público do evento: AAMMDD + sequência do dia (4) + dígito, 11 caracteres. */

const PREFIX_RE = /^\d{6}$/;
const NUM_RE = /^\d{10}$/;

export function yymmddPrefix(at: Date = new Date()): string {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'America/Sao_Paulo',
      year: '2-digit',
      month: '2-digit',
      day: '2-digit',
    })
      .formatToParts(at)
      .map((part) => [part.type, part.value]),
  );
  const prefix = `${parts.year ?? ''}${parts.month ?? ''}${parts.day ?? ''}`;
  if (!PREFIX_RE.test(prefix)) throw new Error(`prefixo invalido: ${prefix}`);
  return prefix;
}

export function checkDigit(num10: string): number {
  if (!NUM_RE.test(num10)) return 0;
  let sum = 0;
  let mult = 2;
  for (let index = 10; index >= 1; index -= 1) {
    sum += mult * Number(num10.charAt(index - 1));
    mult = mult <= 8 ? mult + 1 : 2;
  }
  let digit = 11 - (sum % 11);
  if (digit > 9) digit = 0;
  return digit;
}

export function composePublicCode(prefix: string, seq: number): string {
  const n = Math.min(9999, Math.max(1, Math.trunc(seq)));
  const num10 = `${prefix}${String(n).padStart(4, '0')}`;
  return `${num10}${checkDigit(num10)}`;
}
