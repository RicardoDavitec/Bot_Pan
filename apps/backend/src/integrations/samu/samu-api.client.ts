import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import {
  SAMU_DEFAULT_TIMEOUT_MS,
  SAMU_SERVICE_TOKEN_PATH,
} from './samu-capabilities.types';

type TokenCache = {
  token: string;
  expiresAtMs: number;
};

type ServiceTokenResponse = {
  accessToken?: string;
  expiresIn?: number;
  tokenType?: string;
};

/**
 * Cliente HTTP SAMU com M2M client_credentials e cache de token.
 * Secret só em env (`SAMU_CLIENT_*`). Fail-closed: sem credencial/URL → null.
 */
@Injectable()
export class SamuApiClient {
  private readonly logger = new Logger(SamuApiClient.name);
  private cache: TokenCache | null = null;

  constructor(private readonly config: ConfigService) {}

  getBaseUrl(): string {
    const raw =
      this.config.get<string>('SAMU_API_BASE_URL')?.trim() ||
      process.env.SAMU_API_BASE_URL?.trim() ||
      '';
    return raw.replace(/\/$/, '');
  }

  async fetchJson<T>(
    path: string,
    init?: RequestInit,
    timeoutOverrideMs?: number,
  ): Promise<{ ok: boolean; status: number; data: T | null }> {
    const baseUrl = this.getBaseUrl();
    if (!baseUrl) {
      return { ok: false, status: 0, data: null };
    }

    const url = `${baseUrl}${path.startsWith('/') ? path : `/${path}`}`;
    let auth = await this.getAuthorizationHeader();

    const doFetch = async (authorization: string | null) => {
      const headers: Record<string, string> = {
        Accept: 'application/json',
        ...(init?.headers as Record<string, string> | undefined),
      };
      if (authorization) headers.Authorization = authorization;
      return this.timedFetch(url, { ...init, headers }, timeoutOverrideMs);
    };

    let res: Response;
    try {
      res = await doFetch(auth);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const timedOut = err instanceof Error && err.name === 'AbortError';
      this.logger.warn(
        `Falha HTTP SAMU ${path}: ${timedOut ? 'timeout' : msg}`,
      );
      return { ok: false, status: timedOut ? 408 : 0, data: null };
    }

    if (res.status === 401 && auth && this.hasM2MCredentials()) {
      auth = await this.getAuthorizationHeader(true);
      try {
        res = await doFetch(auth);
      } catch (err) {
        const timedOut = err instanceof Error && err.name === 'AbortError';
        this.logger.warn(`Retry SAMU ${path}: ${timedOut ? 'timeout' : String(err)}`);
        return { ok: false, status: timedOut ? 408 : 0, data: null };
      }
    }

    if (!res.ok) {
      return { ok: false, status: res.status, data: null };
    }

    try {
      const data = (await res.json()) as T;
      return { ok: true, status: res.status, data };
    } catch {
      return { ok: false, status: res.status, data: null };
    }
  }

  async getAuthorizationHeader(forceRefresh = false): Promise<string | null> {
    const token = await this.getM2MToken(forceRefresh);
    return token ? `Bearer ${token}` : null;
  }

  private timeoutMs(): number {
    const raw = Number.parseInt(
      this.config.get<string>('SAMU_TIMEOUT_MS') ?? process.env.SAMU_TIMEOUT_MS ?? '',
      10,
    );
    return Number.isFinite(raw) && raw > 0 ? raw : SAMU_DEFAULT_TIMEOUT_MS;
  }

  private async timedFetch(url: string, init?: RequestInit, timeoutOverrideMs?: number): Promise<Response> {
    const ctrl = new AbortController();
    const ms =
      timeoutOverrideMs != null && Number.isFinite(timeoutOverrideMs) && timeoutOverrideMs > 0
        ? timeoutOverrideMs
        : this.timeoutMs();
    const timer = setTimeout(() => ctrl.abort(), ms);
    try {
      return await fetch(url, { ...init, signal: ctrl.signal });
    } finally {
      clearTimeout(timer);
    }
  }

  private hasM2MCredentials(): boolean {
    return Boolean(this.clientId() && this.clientSecret());
  }

  private clientId(): string {
    return (
      this.config.get<string>('SAMU_CLIENT_ID')?.trim() ||
      process.env.SAMU_CLIENT_ID?.trim() ||
      ''
    );
  }

  private clientSecret(): string {
    return (
      this.config.get<string>('SAMU_CLIENT_SECRET')?.trim() ||
      process.env.SAMU_CLIENT_SECRET?.trim() ||
      ''
    );
  }

  private async getM2MToken(forceRefresh = false): Promise<string | null> {
    if (!forceRefresh && this.cache && Date.now() < this.cache.expiresAtMs) {
      return this.cache.token;
    }

    const clientId = this.clientId();
    const clientSecret = this.clientSecret();
    if (!clientId || !clientSecret) {
      this.cache = null;
      return null;
    }

    const baseUrl = this.getBaseUrl();
    if (!baseUrl) return null;

    try {
      const res = await this.timedFetch(`${baseUrl}${SAMU_SERVICE_TOKEN_PATH}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({
          grant_type: 'client_credentials',
          client_id: clientId,
          client_secret: clientSecret,
        }),
      });

      if (!res.ok) {
        this.logger.warn(`Falha ao obter token M2M SAMU: HTTP ${res.status}`);
        this.cache = null;
        return null;
      }

      const body = (await res.json()) as ServiceTokenResponse;
      const token = body.accessToken?.trim();
      if (!token) {
        this.cache = null;
        return null;
      }

      const expiresIn = Number(body.expiresIn ?? 3600);
      const skewMs = 60_000;
      this.cache = {
        token,
        expiresAtMs: Date.now() + Math.max(0, expiresIn * 1000 - skewMs),
      };
      return token;
    } catch (err) {
      this.logger.warn(`Erro ao obter token M2M SAMU: ${err instanceof Error ? err.message : String(err)}`);
      this.cache = null;
      return null;
    }
  }
}
