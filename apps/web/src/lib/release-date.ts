const RELEASE_TZ = 'America/Sao_Paulo';

/** DATA da release no portal/admin: `DD/MM/AAAA - hh:mm` (fuso SP). */
export function formatReleaseCreatedAt(iso: string | Date | null | undefined): string {
  if (!iso) return '—';
  const date = typeof iso === 'string' ? new Date(iso) : iso;
  if (Number.isNaN(date.getTime())) return '—';
  const day = new Intl.DateTimeFormat('pt-BR', {
    timeZone: RELEASE_TZ,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date);
  const time = new Intl.DateTimeFormat('pt-BR', {
    timeZone: RELEASE_TZ,
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(date);
  return `${day} - ${time}`;
}
