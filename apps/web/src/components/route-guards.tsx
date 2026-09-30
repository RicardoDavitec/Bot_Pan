import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import type { UserRole } from '../auth/types';
import { hasCapability, type WebCapability } from '../lib/permissions';

export function RequireAuth() {
  const { user } = useAuth();
  const location = useLocation();

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  if (user.mustChangePassword) {
    return <Navigate to="/trocar-senha" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}

export function RequireRole({ allowedRoles }: { allowedRoles: UserRole[] }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (!allowedRoles.includes(user.role)) {
    if (hasCapability(user, 'portal.access')) {
      return <Navigate to="/portal/app" replace />;
    }
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}

export function RequireCapability({ capability }: { capability: WebCapability }) {
  const { user } = useAuth();

  if (!user) return <Navigate to="/login" replace />;

  if (!hasCapability(user, capability)) {
    return <Navigate to="/403" replace />;
  }

  return <Outlet />;
}
