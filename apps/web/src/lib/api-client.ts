type RetryConfig = {
  skipAuth?: boolean;
  retried?: boolean;
};

type ApiClientOptions = {
  getAccessToken: () => string | null;
  refreshAccessToken: () => Promise<boolean>;
  onUnauthorized: () => void;
};

export class ApiClient {
  private readonly getAccessToken: ApiClientOptions['getAccessToken'];
  private readonly refreshAccessToken: ApiClientOptions['refreshAccessToken'];
  private readonly onUnauthorized: ApiClientOptions['onUnauthorized'];

  constructor(options: ApiClientOptions) {
    this.getAccessToken = options.getAccessToken;
    this.refreshAccessToken = options.refreshAccessToken;
    this.onUnauthorized = options.onUnauthorized;
  }

  async request<T>(path: string, init: RequestInit = {}, config: RetryConfig = {}): Promise<T> {
    const headers = new Headers(init.headers ?? {});

    if (!config.skipAuth) {
      const token = this.getAccessToken();
      if (token) headers.set('Authorization', `Bearer ${token}`);
    }

    if (
      !headers.has('Content-Type') &&
      init.body &&
      !(typeof FormData !== 'undefined' && init.body instanceof FormData)
    ) {
      headers.set('Content-Type', 'application/json');
    }

    const response = await fetch(`/api${path}`, {
      ...init,
      headers,
      credentials: 'include',
    });

    if (response.status === 401 && !config.skipAuth && !config.retried) {
      const refreshed = await this.refreshAccessToken();
      if (refreshed) {
        return this.request<T>(path, init, { ...config, retried: true });
      }
      this.onUnauthorized();
      throw new Error('Sessao expirada');
    }

    if (!response.ok) {
      const message = await response.text();
      if (response.status === 403 && message.includes('PASSWORD_CHANGE_REQUIRED')) {
        if (!window.location.pathname.endsWith('/trocar-senha')) window.location.assign('/trocar-senha');
        throw new Error('Troque sua senha para continuar.');
      }
      throw new Error(message || `Erro HTTP ${response.status}`);
    }

    if (response.status === 204) {
      return undefined as T;
    }

    const text = await response.text();
    if (!text.trim()) {
      return undefined as T;
    }

    return JSON.parse(text) as T;
  }

  /** Binário autenticado (ex.: áudio do evento, S1.P2): token no header, nunca na URL. */
  async requestBlob(path: string, retried = false): Promise<Blob> {
    const headers = new Headers();
    const token = this.getAccessToken();
    if (token) headers.set('Authorization', `Bearer ${token}`);

    const response = await fetch(`/api${path}`, { headers, credentials: 'include' });
    if (response.status === 401 && !retried) {
      if (await this.refreshAccessToken()) return this.requestBlob(path, true);
      this.onUnauthorized();
      throw new Error('Sessao expirada');
    }
    if (!response.ok) {
      throw new Error(response.status === 404 ? 'Áudio indisponível' : `Erro HTTP ${response.status}`);
    }
    return response.blob();
  }
}
