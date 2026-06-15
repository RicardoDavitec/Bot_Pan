import type { AuthUser } from '../auth/types';

export type WebCapability =
  | 'portal.access'
  | 'portal.download'
  | 'portal.documents'
  | 'admin.panel'
  | 'admin.releases.manage'
  | 'admin.releases.storeArchive'
  | 'admin.releases.delete';

export function getUserCapabilities(user: AuthUser | null | undefined): WebCapability[] {
  if (!user) return [];

  if (user.webProfile?.capabilities?.length) {
    return user.webProfile.capabilities as WebCapability[];
  }

  const caps: WebCapability[] = ['portal.access', 'portal.download', 'portal.documents'];

  if (user.role === 'ADMIN' || user.role === 'ADMIN_MASTER') {
    caps.push('admin.panel', 'admin.releases.manage', 'admin.releases.storeArchive');
  }

  if (user.role === 'ADMIN_MASTER') {
    caps.push('admin.releases.delete');
  }

  return caps;
}

export function hasCapability(
  user: AuthUser | null | undefined,
  capability: WebCapability,
): boolean {
  return getUserCapabilities(user).includes(capability);
}

export function getDefaultRouteForUser(user: AuthUser | null | undefined): string {
  if (!user) return '/login';
  if (user.role === 'ADMIN' || user.role === 'ADMIN_MASTER') return '/admin';
  return '/portal/app';
}

/** Evita redirecionar USER de volta para /admin após login. */
export function resolvePostLoginRedirect(
  user: AuthUser,
  from?: string | null,
): string {
  const fallback = getDefaultRouteForUser(user);

  if (!from || from === '/login' || from === '/signup') {
    return fallback;
  }

  if (from.startsWith('/admin') && !hasCapability(user, 'admin.panel')) {
    return fallback;
  }

  if (from.startsWith('/portal') && !hasCapability(user, 'portal.access')) {
    return fallback;
  }

  return from;
}
