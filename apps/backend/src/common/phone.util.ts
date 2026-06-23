/**
 * Normaliza telefone para armazenamento: apenas dígitos, sem código do país (+55).
 */
export function normalizePhoneDigits(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.startsWith('55') && digits.length >= 12) {
    return digits.slice(2);
  }
  return digits;
}

export function isValidBrazilPhone(phone: string): boolean {
  const digits = normalizePhoneDigits(phone);
  return digits.length === 10 || digits.length === 11;
}
