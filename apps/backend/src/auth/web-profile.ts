import type { UserRole } from './auth.constants';
import { canBeContact, isStaff, isTitular, type ProfileUser } from './profile';

export const WEB_CAPABILITIES = [
  'portal.access',
  'portal.download',
  'portal.documents',
  'admin.panel',
  'admin.releases.manage',
  'admin.releases.storeArchive',
  'admin.releases.delete',
] as const;

export type WebCapability = (typeof WEB_CAPABILITIES)[number];

export type WebProfile = {
  isTitular: boolean;
  isContact: boolean;
  capabilities: WebCapability[];
};

export function resolveWebCapabilities(role: UserRole | string): WebCapability[] {
  const caps: WebCapability[] = ['portal.access', 'portal.download', 'portal.documents'];

  if (isStaff({ role })) {
    caps.push('admin.panel', 'admin.releases.manage', 'admin.releases.storeArchive');
  }

  if (role === 'ADMIN_MASTER') {
    caps.push('admin.releases.delete');
  }

  return caps;
}

export function buildWebProfile(user: ProfileUser): WebProfile {
  return {
    isTitular: isTitular(user),
    isContact: canBeContact(user),
    capabilities: resolveWebCapabilities(user.role),
  };
}
