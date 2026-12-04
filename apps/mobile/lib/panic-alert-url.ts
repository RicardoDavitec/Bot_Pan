const EVENT_ID = /^[A-Za-z0-9-]{8,80}$/;

function takeId(value: string | undefined): string | null {
  if (!value || !EVENT_ID.test(value)) return null;
  return value;
}

/** Id do alerta em scheme proprio (host `received`) ou em https://panico.franca.sp.gov.br/alerta/<id>. */
export function parsePanicEventIdFromUrl(url: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    const scheme = parsed.protocol.replace(/:$/, '').toLowerCase();
    const host = parsed.hostname.toLowerCase();
    const segments = parsed.pathname.split('/').filter(Boolean);

    if (scheme === 'botaodopanico' || scheme === 'vitaguard') {
      if (host === 'received') return takeId(segments[0]);
      if (segments[0] === 'received') return takeId(segments[1]);
      if (segments[0] === 'alerta') return takeId(segments[1]);
      return null;
    }

    if (
      (scheme === 'https' || scheme === 'http') &&
      (host === 'panico.franca.sp.gov.br' || host === 'www.panico.franca.sp.gov.br')
    ) {
      if (segments[0] === 'alerta') return takeId(segments[1]);
      if (segments[0] === 'received') return takeId(segments[1]);
    }
  } catch {
    return null;
  }
  return null;
}
