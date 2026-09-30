import type { UserRole, UserService } from '../lib/profile';

export type { UserRole, UserService };

export type AccountStatus = 'PENDING' | 'ACTIVE' | 'REJECTED' | 'INACTIVE';

export type WebProfile = {
  isTitular: boolean;
  isContact: boolean;
  capabilities: string[];
};

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: UserRole;
  accountStatus?: AccountStatus;
  service?: UserService | null;
  contact?: boolean;
  mustChangePassword?: boolean;
  registrationSource?: 'ASSISTED_PANEL' | 'OPEN_APP' | 'SELF_REGISTERED';
  createdAt?: string;
  webProfile?: WebProfile;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};
