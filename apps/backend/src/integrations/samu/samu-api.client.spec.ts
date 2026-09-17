import { SamuApiClient } from './samu-api.client';

describe('SamuApiClient', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
  });

  it('reutiliza token em cache ate perto do exp', async () => {
    let tokenCalls = 0;
    global.fetch = jest.fn(async (input: RequestInfo | URL) => {
      const url = String(input);
      if (url.endsWith('/auth/service/token')) {
        tokenCalls += 1;
        return new Response(
          JSON.stringify({ accessToken: 'tok-samu', expiresIn: 3600, tokenType: 'Bearer' }),
          { status: 200, headers: { 'Content-Type': 'application/json' } },
        );
      }
      return new Response(JSON.stringify({ version: 1 }), { status: 200 });
    }) as typeof fetch;

    const config = {
      get: (key: string) => {
        if (key === 'SAMU_CLIENT_ID') return 'bot-pan';
        if (key === 'SAMU_CLIENT_SECRET') return 'secret';
        if (key === 'SAMU_API_BASE_URL') return 'http://127.0.0.1:3700';
        if (key === 'SAMU_TIMEOUT_MS') return '3000';
        return undefined;
      },
    };

    const client = new SamuApiClient(config as any);
    const h1 = await client.getAuthorizationHeader();
    const h2 = await client.getAuthorizationHeader();

    expect(h1).toBe('Bearer tok-samu');
    expect(h2).toBe('Bearer tok-samu');
    expect(tokenCalls).toBe(1);
  });

  it('sem URL ou secret nao chama SAMU', async () => {
    global.fetch = jest.fn() as typeof fetch;
    const config = { get: () => undefined };
    const client = new SamuApiClient(config as any);
    const out = await client.fetchJson('/integrations/bot-pan/capabilities');
    expect(out).toEqual({ ok: false, status: 0, data: null });
    expect(global.fetch).not.toHaveBeenCalled();
  });
});
