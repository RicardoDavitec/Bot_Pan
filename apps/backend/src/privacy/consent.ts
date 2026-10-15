/** S3.P4 (SUG-022): versao vigente dos termos/politica aceitos no app e no portal. */
export function currentConsentVersion(): string {
  return process.env.CONSENT_VERSION?.trim() || '2026-10';
}

/** Campos de consentimento a gravar quando o cliente declara o aceite; nada se ja aceitou a mesma versao. */
export function consentFields(
  declared: string | undefined,
  current: { consentVersion?: string | null } | null,
  ip: string | null,
  now = new Date(),
): { consentVersion: string; consentAt: Date; consentIp: string | null } | null {
  const version = declared?.trim();
  if (!version) return null;
  if (current?.consentVersion === version) return null;
  return { consentVersion: version.slice(0, 32), consentAt: now, consentIp: ip };
}
