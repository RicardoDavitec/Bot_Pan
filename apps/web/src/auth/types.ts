export type UserRole = 'USER' | 'ADMIN' | 'ADMIN_MASTER';

export type AccountStatus = 'PENDING' | 'ACTIVE' | 'REJECTED';

export type AuthUser = {
  id: string;
  name: string;
  email: string;
  cpf: string;
  role: UserRole;
  accountStatus?: AccountStatus;
  active: boolean;
  supportOnly?: boolean;
  service?: 'PANIC' | 'HEALTH';
  mustChangePassword?: boolean;
  registrationSource?: 'ASSISTED_PANEL' | 'INVITED' | 'OPEN_APP' | 'SELF_REGISTERED';
  createdAt?: string;
};

export type AuthTokens = {
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
};
