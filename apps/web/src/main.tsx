import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './auth/auth-context';
import { RequireAuth, RequireRole } from './components/route-guards';
import { AdminLayout } from './layouts/admin-layout';
import { PublicLayout } from './layouts/public-layout';
import { AdminHomePage } from './pages/admin/admin-home-page';
import { AdminConfigPage } from './pages/admin/admin-config-page';
import { AdminAccessPage } from './pages/admin/admin-access-page';
import { AdminUsersPage } from './pages/admin/admin-users-page';
import { AdminContactsPage } from './pages/admin/admin-contacts-page';
import { AdminReportsPage } from './pages/admin/admin-reports-page';
import { AdminEventsPage } from './pages/admin/admin-events-page';
import { PendingUsersPage } from './pages/admin/pending-users-page';
import { ForbiddenPage } from './pages/forbidden-page';
import { LoginPage } from './pages/login-page';
import { NotFoundPage } from './pages/not-found-page';
import { AccountStatusPage } from './pages/account-status-page';
import { PoliciesPage } from './pages/public/policies-page';
import { SignupPage } from './pages/signup-page';
import { TermsPage } from './pages/public/terms-page';
import './styles.css';

const router = createBrowserRouter([
  {
    path: '/',
    element: <PublicLayout />,
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: 'login', element: <LoginPage /> },
      { path: 'signup', element: <SignupPage /> },
      { path: 'politicas', element: <PoliciesPage /> },
      { path: 'termos', element: <TermsPage /> },
      { path: 'conta-status/:status', element: <AccountStatusPage /> },
      { path: '403', element: <ForbiddenPage /> },
    ],
  },
  {
    path: '/admin',
    element: <RequireAuth />,
    children: [
      {
        element: <RequireRole allowedRoles={['ADMIN', 'ADMIN_MASTER']} />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              { index: true, element: <AdminHomePage /> },
              { path: 'config', element: <AdminConfigPage /> },
              { path: 'usuarios-pendentes', element: <PendingUsersPage /> },
              { path: 'acessos', element: <AdminAccessPage /> },
              { path: 'usuarios', element: <AdminUsersPage /> },
              { path: 'contatos', element: <AdminContactsPage /> },
              { path: 'dados', element: <Navigate to="/admin/usuarios" replace /> },
              { path: 'relatorios', element: <AdminReportsPage /> },
              { path: 'eventos', element: <AdminEventsPage /> },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: <NotFoundPage /> },
]);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>
  </React.StrictMode>,
);
