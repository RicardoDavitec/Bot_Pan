import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './auth/auth-context';
import { RequireAuth, RequireRole } from './components/route-guards';
import './styles.css';

const routeFallback = <div className="route-loading">Carregando...</div>;

const router = createBrowserRouter([
  {
    path: '/',
    lazy: async () => {
      const { PublicLayout } = await import('./layouts/public-layout');
      return { Component: PublicLayout };
    },
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      {
        path: 'login',
        lazy: async () => {
          const { LoginPage } = await import('./pages/login-page');
          return { Component: LoginPage };
        },
      },
      {
        path: 'signup',
        lazy: async () => {
          const { SignupPage } = await import('./pages/signup-page');
          return { Component: SignupPage };
        },
      },
      {
        path: 'politicas',
        lazy: async () => {
          const { PoliciesPage } = await import('./pages/public/policies-page');
          return { Component: PoliciesPage };
        },
      },
      {
        path: 'termos',
        lazy: async () => {
          const { TermsPage } = await import('./pages/public/terms-page');
          return { Component: TermsPage };
        },
      },
      {
        path: 'conta-status/:status',
        lazy: async () => {
          const { AccountStatusPage } = await import('./pages/account-status-page');
          return { Component: AccountStatusPage };
        },
      },
      {
        path: '403',
        lazy: async () => {
          const { ForbiddenPage } = await import('./pages/forbidden-page');
          return { Component: ForbiddenPage };
        },
      },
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
            lazy: async () => {
              const { AdminLayout } = await import('./layouts/admin-layout');
              return { Component: AdminLayout };
            },
            children: [
              {
                index: true,
                lazy: async () => {
                  const { EventsMapPage } = await import('./pages/admin/events-map-page');
                  return { Component: EventsMapPage };
                },
              },
              {
                path: 'dashboard',
                lazy: async () => {
                  const { AdminHomePage } = await import('./pages/admin/admin-home-page');
                  return { Component: AdminHomePage };
                },
              },
              {
                path: 'config',
                lazy: async () => {
                  const { AdminConfigPage } = await import('./pages/admin/admin-config-page');
                  return { Component: AdminConfigPage };
                },
              },
              {
                path: 'usuarios-pendentes',
                lazy: async () => {
                  const { PendingUsersPage } = await import('./pages/admin/pending-users-page');
                  return { Component: PendingUsersPage };
                },
              },
              {
                path: 'acessos',
                lazy: async () => {
                  const { AdminAccessPage } = await import('./pages/admin/admin-access-page');
                  return { Component: AdminAccessPage };
                },
              },
              {
                path: 'usuarios',
                lazy: async () => {
                  const { AdminUsersPage } = await import('./pages/admin/admin-users-page');
                  return { Component: AdminUsersPage };
                },
              },
              {
                path: 'contatos',
                lazy: async () => {
                  const { AdminContactsPage } = await import('./pages/admin/admin-contacts-page');
                  return { Component: AdminContactsPage };
                },
              },
              { path: 'dados', element: <Navigate to="/admin/usuarios" replace /> },
              {
                path: 'relatorios',
                lazy: async () => {
                  const { AdminReportsPage } = await import('./pages/admin/admin-reports-page');
                  return { Component: AdminReportsPage };
                },
              },
              {
                path: 'eventos',
                element: <Navigate to="/admin" replace />,
              },
              {
                path: 'eventos-legado',
                lazy: async () => {
                  const { AdminEventsPage } = await import('./pages/admin/admin-events-page');
                  return { Component: AdminEventsPage };
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    lazy: async () => {
      const { NotFoundPage } = await import('./pages/not-found-page');
      return { Component: NotFoundPage };
    },
  },
]);

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <React.Suspense fallback={routeFallback}>
        <RouterProvider router={router} />
      </React.Suspense>
    </AuthProvider>
  </React.StrictMode>,
);
