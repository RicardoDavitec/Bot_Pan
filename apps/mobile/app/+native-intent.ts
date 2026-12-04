import { parsePanicEventIdFromUrl } from '@/lib/panic-alert-url';

export function redirectSystemPath({
  path,
}: {
  path: string;
  initial: boolean;
}): string {
  const eventId = parsePanicEventIdFromUrl(path);
  if (eventId) return `/alerta/${eventId}`;
  return path;
}
