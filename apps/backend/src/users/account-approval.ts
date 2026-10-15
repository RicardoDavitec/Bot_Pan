import type { AccountStatus } from '../auth/auth.constants';
import { isStaff, type ProfileUser } from '../auth/profile';

type RegistrationSource = 'ASSISTED_PANEL' | 'OPEN_APP' | 'SELF_REGISTERED';

/**
 * S3.P2 (SUG-007): ACTIVE imediato so em cadastro assistido por staff identificado.
 * Staff pode pedir outro status explicitamente; sem staff, sempre PENDING.
 */
export function initialAccountStatus(
  source: RegistrationSource,
  actor: ProfileUser | undefined,
  requested?: AccountStatus,
): AccountStatus {
  if (!actor || !isStaff(actor)) return 'PENDING';
  if (requested) return requested;
  return source === 'ASSISTED_PANEL' ? 'ACTIVE' : 'PENDING';
}

/** Campos de trilha ao mudar o status: quem aprovou e quando; motivo da recusa. */
export function approvalTrail(
  next: AccountStatus,
  previous: AccountStatus,
  actorId: string,
  rejectedReason?: string,
): { approvedById?: string; approvedAt?: Date; rejectedReason?: string | null } {
  if (next === previous) return {};
  if (next === 'ACTIVE') return { approvedById: actorId, approvedAt: new Date(), rejectedReason: null };
  if (next === 'REJECTED') return { rejectedReason: rejectedReason?.trim() || null };
  return {};
}
