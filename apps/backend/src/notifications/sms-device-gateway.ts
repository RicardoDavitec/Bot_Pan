/** Cliente do servidor local de SMS no celular (API compatível com SMS Gateway, modo local). */

const BLOCKED_HOSTS = new Set(['metadata.google.internal', '169.254.169.254']);

export type DeviceGatewayResult =
  | { ok: true; id: string | null }
  | { ok: false; error: string; httpStatus?: number };

export type DeviceDiagnosticStep = {
  id: 'url' | 'health' | 'auth';
  status: 'pass' | 'fail' | 'warn';
  message: string;
  ms?: number;
  httpStatus?: number;
};

export type DeviceDiagnoseResult = {
  ok: boolean;
  error?: string;
  httpStatus?: number;
  checkedUrl: string | null;
  steps: DeviceDiagnosticStep[];
  summary: string;
};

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

function classifyNetwork(error: unknown): { error: 'sms_device_timeout' | 'sms_device_unreachable'; detail: string } {
  const message = error instanceof Error ? error.message : String(error);
  if (/abort|timeout/i.test(message)) {
    return {
      error: 'sms_device_timeout',
      detail:
        'Tempo esgotado. O servidor Bot_Pan não alcançou este endereço a tempo. Confira se a URL usa o IP atual da estação Windows (não um IP DHCP antigo), se o portproxy :8080 está ativo, o cabo USB, o adb forward e o Local Server no app.',
    };
  }
  return {
    error: 'sms_device_unreachable',
    detail:
      'Conexão recusada ou host inalcançável a partir do servidor Bot_Pan. Confira firewall (TCP 8080 só de 172.21.31.167), IP da URL, portproxy e se o aplicativo está com Local Server ligado.',
  };
}

/**
 * Rotina de diagnóstico do botão "Testar conexão com o celular".
 * Roda no servidor NestJS (não no navegador): URL → GET /health → GET /devices.
 */
export async function diagnoseDeviceGateway(
  input: { baseUrl: string; username: string; password: string },
  fetchImpl: typeof fetch = fetch,
): Promise<DeviceDiagnoseResult> {
  const steps: DeviceDiagnosticStep[] = [];
  const raw = input.baseUrl?.trim() || '';
  const url = deviceGatewayUrl(raw);

  if (!url) {
    const summary =
      'URL inválida ou vazia. Use http(s) sem usuário/senha no endereço (ex.: http://172.21.200.54:8080).';
    steps.push({ id: 'url', status: 'fail', message: summary });
    return { ok: false, error: 'sms_device_url_invalid', checkedUrl: null, steps, summary };
  }

  const checkedUrl = `${url.origin}${url.pathname.replace(/\/+$/, '') || ''}`;
  steps.push({
    id: 'url',
    status: 'pass',
    message: `URL aceita: ${deviceEndpoint(url, 'devices')} (o teste parte do servidor Bot_Pan, não do navegador).`,
  });

  const healthUrl = deviceEndpoint(url, 'health');
  const healthStarted = Date.now();
  try {
    const health = await fetchImpl(healthUrl, {
      method: 'GET',
      headers: { Accept: 'application/json' },
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    const healthMs = Date.now() - healthStarted;
    if (health.status === 200) {
      steps.push({
        id: 'health',
        status: 'pass',
        message: `GET /health respondeu 200 em ${healthMs} ms — o host:porta está alcançável.`,
        ms: healthMs,
        httpStatus: 200,
      });
    } else if (health.status === 500) {
      steps.push({
        id: 'health',
        status: 'warn',
        message: `GET /health respondeu 500 em ${healthMs} ms — o aparelho pode estar sem internet validada; o SMS do chip não depende disso. O caminho de rede até a porta está ok.`,
        ms: healthMs,
        httpStatus: 500,
      });
    } else if (health.status === 404) {
      steps.push({
        id: 'health',
        status: 'fail',
        message: `GET /health respondeu 404 em ${healthMs} ms — o endereço não parece o SMS Gateway esperado.`,
        ms: healthMs,
        httpStatus: 404,
      });
      return {
        ok: false,
        error: 'sms_device_health_not_found',
        httpStatus: 404,
        checkedUrl,
        steps,
        summary: 'O endereço respondeu, mas não é o servidor de SMS esperado.',
      };
    } else {
      steps.push({
        id: 'health',
        status: 'warn',
        message: `GET /health respondeu HTTP ${health.status} em ${healthMs} ms. Seguindo para o teste de usuário/senha.`,
        ms: healthMs,
        httpStatus: health.status,
      });
    }
  } catch (error) {
    const healthMs = Date.now() - healthStarted;
    const classified = classifyNetwork(error);
    steps.push({
      id: 'health',
      status: 'fail',
      message: `GET /health falhou em ${healthMs} ms. ${classified.detail}`,
      ms: healthMs,
    });
    return {
      ok: false,
      error: classified.error,
      checkedUrl,
      steps,
      summary:
        classified.error === 'sms_device_timeout'
          ? 'O celular não respondeu a tempo (falha de alcance de rede a partir do servidor).'
          : 'Não foi possível alcançar o celular (falha de alcance de rede a partir do servidor).',
    };
  }

  const devicesUrl = deviceEndpoint(url, 'devices');
  const authStarted = Date.now();
  try {
    const response = await fetchImpl(devicesUrl, {
      method: 'GET',
      headers: { Accept: 'application/json', ...authHeader(input.username, input.password) },
      redirect: 'error',
      signal: AbortSignal.timeout(5_000),
    });
    const authMs = Date.now() - authStarted;
    if (response.status === 401 || response.status === 403) {
      steps.push({
        id: 'auth',
        status: 'fail',
        message: `GET /devices respondeu ${response.status} em ${authMs} ms — usuário ou senha recusados. Copie de Ajustes → Local Server no app (a senha desta instalação começa com I maiúsculo).`,
        ms: authMs,
        httpStatus: response.status,
      });
      return {
        ok: false,
        error: `sms_device_http_${response.status}`,
        httpStatus: response.status,
        checkedUrl,
        steps,
        summary: 'O celular recusou o usuário ou a senha.',
      };
    }
    if (response.status === 404) {
      steps.push({
        id: 'auth',
        status: 'fail',
        message: `GET /devices respondeu 404 em ${authMs} ms — endpoint ausente; confira se a URL base está correta.`,
        ms: authMs,
        httpStatus: 404,
      });
      return {
        ok: false,
        error: 'sms_device_health_not_found',
        httpStatus: 404,
        checkedUrl,
        steps,
        summary: 'O endereço respondeu, mas não é o servidor de SMS esperado.',
      };
    }
    if (!response.ok) {
      steps.push({
        id: 'auth',
        status: 'fail',
        message: `GET /devices respondeu HTTP ${response.status} em ${authMs} ms.`,
        ms: authMs,
        httpStatus: response.status,
      });
      return {
        ok: false,
        error: `sms_device_http_${response.status}`,
        httpStatus: response.status,
        checkedUrl,
        steps,
        summary: `O celular respondeu com HTTP ${response.status} no teste de autenticação.`,
      };
    }
    steps.push({
      id: 'auth',
      status: 'pass',
      message: `GET /devices respondeu ${response.status} em ${authMs} ms — usuário e senha aceitos.`,
      ms: authMs,
      httpStatus: response.status,
    });
    return {
      ok: true,
      checkedUrl,
      steps,
      summary: 'Conexão aceita: rede alcançável e credenciais válidas.',
    };
  } catch (error) {
    const authMs = Date.now() - authStarted;
    const classified = classifyNetwork(error);
    steps.push({
      id: 'auth',
      status: 'fail',
      message: `GET /devices falhou em ${authMs} ms após /health ter respondido. ${classified.detail}`,
      ms: authMs,
    });
    return {
      ok: false,
      error: classified.error,
      checkedUrl,
      steps,
      summary: 'A porta respondeu em /health, mas o teste autenticado em /devices falhou por rede.',
    };
  }
}
