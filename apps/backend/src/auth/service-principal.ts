export type ServicePrincipal = {
  id: string;
  clientId: string;
  typ: 'service';
  scopes: string[];
};

export type AuthPrincipal = {
  id: string;
  role?: string;
  typ?: 'service';
  scopes?: string[];
  clientId?: string;
};

export function isServicePrincipal(user: AuthPrincipal | undefined): user is ServicePrincipal {
  return user?.typ === 'service';
}
