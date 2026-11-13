/** Cliente do servidor local de SMS no celular (API compatível com SMS Gateway, modo local). */

const BLOCKED_HOSTS = new Set(['metadata.google.internal', '169.254.169.254']);

export type DeviceGatewayResult =
  | { ok: true; id: string | null }
  | { ok: false; error: string; httpStatus?: number };

export function deviceGatewayUrl(raw: string): URL | null {
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 300) return null;
  let url: URL;
  try {
    url = new URL(trimmed);
  } catch {
    return null;
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (url.username || url.password) return null;
  const host = url.hostname.replace(/^\[|\]$/g, '').toLowerCase();
  if (BLOCKED_HOSTS.has(host) || host.startsWith('169.254.')) return null;
  return url;
}

export function deviceEndpoint(base: URL, leaf: 'message' | 'health' | 'devices'): string {
  const path = base.pathname.replace(/\/+$/, '');
  if (path.endsWith(`/${leaf}`)) return `${base.origin}${path}${base.search}`;
  const prefix = path === '' || path === '/' ? '' : path;
  return `${base.origin}${prefix}/${leaf}${base.search}`;
}

function authHeader(username: string, password: string): Record<string, string> {
  if (!username && !password) return {};
  return { Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString('base64')}` };
}

function networkError(error: unknown): DeviceGatewayResult {
  const message = error instanceof Error ? error.message : String(error);
  if (/abort|timeout/i.test(message)) return { ok: false, error: 'sms_device_timeout' };
  return { ok: false, error: 'sms_device_unreachable' };
}

export async function sendDeviceSms(
  input: {
    baseUrl: string;
    username: string;
    password: string;
    toE164: string;
    text: string;
    simNumber: 1 | 2;
  },
  fetchImpl: typeof fetch = fetch,
): Promise<DeviceGatewayResult> {
  const url = deviceGatewayUrl(input.baseUrl);
  if (!url) return { ok: false, error: 'sms_device_url_invalid' };
  try {
    const response = await fetchImpl(deviceEndpoint(url, 'message'), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...authHeader(input.username, input.password),
      },
      body: JSON.stringify({
        textMessage: { text: input.text },
        phoneNumbers: [input.toE164],
        simNumber: input.simNumber,
      }),
      redirect: 'error',
      signal: AbortSignal.timeout(12_000),
    });
    if (!response.ok) return { ok: false, error: `sms_device_http_${response.status}`, httpStatus: response.status };
    const payload = (await response.json().catch(() => ({}))) as { id?: unknown };
    return { ok: true, id: typeof payload.id === 'string' ? payload.id : null };
  } catch (error) {
    return networkError(error);
  }
}

export async function probeDeviceGateway(
  input: { baseUrl: string; username: string; password: string },
  fetchImpl: typeof fetch = fetch,
): Promise<DeviceGatewayResult> {
  const url = deviceGatewayUrl(input.baseUrl);
  if (!url) return { ok: false, error: 'sms_device_url_invalid' };
  try {
    const response = await fetchImpl(deviceEndpoint(url, 'devices'), {
      method: 'GET',
      headers: { Accept: 'application/json', ...authHeader(input.username, input.password) },
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    if (response.status === 404) return { ok: false, error: 'sms_device_health_not_found', httpStatus: 404 };
    if (!response.ok) return { ok: false, error: `sms_device_http_${response.status}`, httpStatus: response.status };
    return { ok: true, id: null };
  } catch (error) {
    return networkError(error);
  }
}
