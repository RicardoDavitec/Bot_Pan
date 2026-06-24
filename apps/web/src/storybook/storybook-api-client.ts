import { ApiClient } from '../lib/api-client';
import { MockStore } from './mock-store';

function parseBody(init?: RequestInit): Record<string, unknown> {
  if (!init?.body || typeof init.body !== 'string') return {};
  try {
    return JSON.parse(init.body) as Record<string, unknown>;
  } catch {
    return {};
  }
}

export class StorybookApiClient extends ApiClient {
  constructor(private readonly store: MockStore) {
    super({
      getAccessToken: () => 'storybook-access-token',
      refreshAccessToken: async () => true,
      onUnauthorized: () => {},
    });
  }

  override async request<T>(path: string, init: RequestInit = {}): Promise<T> {
    const method = (init.method ?? 'GET').toUpperCase();
    const body = parseBody(init);

    if (method === 'GET' && path === '/users') {
      return this.store.listUsers() as T;
    }

    if (method === 'GET' && path === '/users/pending') {
      return this.store.listPendingUsers() as T;
    }

    if (method === 'GET' && path === '/device-tokens') {
      return this.store.listDeviceTokens() as T;
    }

    const contactsMatch = path.match(/^\/contacts\/for-user\/([^/]+)$/);
    if (method === 'GET' && contactsMatch) {
      return this.store.listContactsForUser(contactsMatch[1]) as T;
    }

    if (method === 'POST' && path === '/users') {
      return this.store.createUser(body) as T;
    }

    const userPatchMatch = path.match(/^\/users\/([^/]+)$/);
    if (method === 'PATCH' && userPatchMatch) {
      return this.store.updateUser(userPatchMatch[1], body) as T;
    }

    if (method === 'DELETE' && userPatchMatch) {
      this.store.deleteUser(userPatchMatch[1]);
      return undefined as T;
    }

    const userStatusMatch = path.match(/^\/users\/([^/]+)\/status$/);
    if (method === 'PATCH' && userStatusMatch) {
      const status = String(body.accountStatus ?? 'PENDING') as 'PENDING' | 'ACTIVE' | 'REJECTED';
      return this.store.updateUserStatus(userStatusMatch[1], status) as T;
    }

    const tokenDeleteMatch = path.match(/^\/device-tokens\/([^/]+)$/);
    if (method === 'DELETE' && tokenDeleteMatch) {
      this.store.deleteDeviceToken(tokenDeleteMatch[1]);
      return undefined as T;
    }

    const contactCreateMatch = path.match(/^\/contacts\/for-user\/([^/]+)$/);
    if (method === 'POST' && contactCreateMatch) {
      return this.store.createContact(contactCreateMatch[1], body) as T;
    }

    const contactPatchMatch = path.match(/^\/contacts\/([^/]+)$/);
    if (method === 'PATCH' && contactPatchMatch) {
      return this.store.updateContact(contactPatchMatch[1], body) as T;
    }

    if (method === 'DELETE' && contactPatchMatch) {
      this.store.deleteContact(contactPatchMatch[1]);
      return undefined as T;
    }

    if (method === 'GET' && path === '/caregivers') {
      return this.store.listCaregivers() as T;
    }

    if (method === 'POST' && path === '/caregivers') {
      return this.store.createCaregiver(body) as T;
    }

    const caregiverPatchMatch = path.match(/^\/caregivers\/([^/]+)$/);
    if (method === 'PATCH' && caregiverPatchMatch) {
      return this.store.updateCaregiver(caregiverPatchMatch[1], body) as T;
    }

    if (method === 'DELETE' && caregiverPatchMatch) {
      this.store.deleteCaregiver(caregiverPatchMatch[1]);
      return undefined as T;
    }

    if (method === 'GET' && path === '/admin/app-releases') {
      return this.store.listAppReleases() as T;
    }

    if (method === 'GET' && path === '/admin/app-releases/store-archives') {
      return this.store.listStoreArchives() as T;
    }

    if (method === 'GET' && path === '/app-releases') {
      return this.store.listPublishedAppReleases() as T;
    }

    const releasePatchMatch = path.match(/^\/admin\/app-releases\/([^/]+)$/);
    if (method === 'PATCH' && releasePatchMatch) {
      return this.store.updateAppRelease(releasePatchMatch[1], body) as T;
    }

    if (method === 'DELETE' && releasePatchMatch) {
      this.store.deleteAppRelease(releasePatchMatch[1]);
      return undefined as T;
    }

    throw new Error(`StorybookApiClient: rota nao mockada (${method} ${path})`);
  }
}

export function installStorybookFetch(store: MockStore): () => void {
  const originalFetch = globalThis.fetch.bind(globalThis);

  globalThis.fetch = async (input: RequestInfo | URL, init?: RequestInit) => {
    const url = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
    const method = (init?.method ?? 'GET').toUpperCase();

    if (url.endsWith('/api/admin/config')) {
      if (method === 'GET') {
        return new Response(JSON.stringify(store.getAppSettings()), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }

      if (method === 'PUT') {
        const body = parseBody(init);
        const updated = store.updateAppSettings(body);
        return new Response(JSON.stringify(updated), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        });
      }
    }

    const adminDownloadMatch = url.match(/\/api\/admin\/app-releases\/([^/]+)\/download$/);
    if (method === 'GET' && adminDownloadMatch) {
      return new Response(new Blob(['storybook-apk-mock']), {
        status: 200,
        headers: { 'Content-Type': 'application/vnd.android.package-archive' },
      });
    }

    const portalDownloadMatch = url.match(/\/api\/app-releases\/([^/]+)\/download$/);
    if (method === 'GET' && portalDownloadMatch) {
      return new Response(new Blob(['storybook-apk-mock']), {
        status: 200,
        headers: { 'Content-Type': 'application/vnd.android.package-archive' },
      });
    }

    return originalFetch(input, init);
  };

  return () => {
    globalThis.fetch = originalFetch;
  };
}
