export const USER_ROLES = ['USER', 'ADMIN', 'ADMIN_MASTER'] as const;

export type UserRole = (typeof USER_ROLES)[number];

export const ACCOUNT_STATUSES = ['PENDING', 'ACTIVE', 'REJECTED'] as const;

export type AccountStatus = (typeof ACCOUNT_STATUSES)[number];
