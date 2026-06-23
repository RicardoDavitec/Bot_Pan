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

/** Formato E.164 Brasil para Twilio (+55 + DDD + numero). */
export function normalizePhoneForTwilio(phone: string): string | null {
  const digits = normalizePhoneDigits(phone);
  if (!isValidBrazilPhone(digits)) {
    return null;
  }
  return `+55${digits}`;
}

/** Telefones legados da migration ou placeholders invalidos para SMS. */
export function isPlaceholderPhone(phone: string): boolean {
  const digits = normalizePhoneDigits(phone);
  return /^0+$/.test(digits);
}

/**
 * Prioriza telefone do EmergencyContact; fallback para User.phone.
 * Ignora placeholders e numeros invalidos.
 */
export function resolveEmergencyContactPhone(
  contactPhone: string | null | undefined,
  userPhone: string | null | undefined,
): string | null {
  for (const candidate of [contactPhone, userPhone]) {
    if (!candidate?.trim()) continue;
    if (isPlaceholderPhone(candidate)) continue;
    const digits = normalizePhoneDigits(candidate);
    if (!isValidBrazilPhone(digits)) continue;
    return digits;
  }
  return null;
}
