import type { UserRole } from './auth.constants';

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

type UserForProfile = {
  id: string;
  role: string;
  registrationSource: string;
};

export function resolveWebCapabilities(
  role: UserRole | string,
  flags: { isTitular: boolean; isContact: boolean },
): WebCapability[] {
  const caps: WebCapability[] = ['portal.access', 'portal.download', 'portal.documents'];

  if (role === 'CUIDADOR') {
    return caps;
  }

  if (role === 'ADMIN' || role === 'ADMIN_MASTER') {
    caps.push('admin.panel', 'admin.releases.manage', 'admin.releases.storeArchive');
  }

  if (role === 'ADMIN_MASTER') {
    caps.push('admin.releases.delete');
  }

  return caps;
}

export async function buildWebProfile(
  prisma: {
    emergencyContact: {
      count: (args: { where: { contactUserId: string } }) => Promise<number>;
    };
    device: { count: (args: { where: { userId: string } }) => Promise<number> };
    panicEvent: { count: (args: { where: { userId: string } }) => Promise<number> };
  },
  user: UserForProfile,
): Promise<WebProfile> {
  const isContact = await prisma.emergencyContact.count({
    where: { contactUserId: user.id },
  }).then((n) => n > 0);

  const [deviceCount, panicCount] = await Promise.all([
    prisma.device.count({ where: { userId: user.id } }),
    prisma.panicEvent.count({ where: { userId: user.id } }),
  ]);

  const isTitular =
    user.role === 'USER' &&
    (user.registrationSource !== 'INVITED' || deviceCount > 0 || panicCount > 0);

  const capabilities = resolveWebCapabilities(user.role, { isTitular, isContact });

  return { isTitular, isContact, capabilities };
}
