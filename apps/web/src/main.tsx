import React, { Suspense, lazy } from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { AuthProvider } from './auth/auth-context';
import { RequireAuth, RequireRole } from './components/route-guards';

const AdminLayout = lazy(() => import('./layouts/admin-layout').then((m) => ({ default: m.AdminLayout })));
const PublicLayout = lazy(() => import('./layouts/public-layout').then((m) => ({ default: m.PublicLayout })));
const AdminHomePage = lazy(() => import('./pages/admin/admin-home-page').then((m) => ({ default: m.AdminHomePage })));
const AdminConfigPage = lazy(() => import('./pages/admin/admin-config-page').then((m) => ({ default: m.AdminConfigPage })));
const AdminAccessPage = lazy(() => import('./pages/admin/admin-access-page').then((m) => ({ default: m.AdminAccessPage })));
const AdminUsersPage = lazy(() => import('./pages/admin/admin-users-page').then((m) => ({ default: m.AdminUsersPage })));
const AdminContactsPage = lazy(() => import('./pages/admin/admin-contacts-page').then((m) => ({ default: m.AdminContactsPage })));
const AdminReportsPage = lazy(() => import('./pages/admin/admin-reports-page').then((m) => ({ default: m.AdminReportsPage })));
const AdminEventsPage = lazy(() => import('./pages/admin/admin-events-page').then((m) => ({ default: m.AdminEventsPage })));
const EventsMapPage = lazy(() => import('./pages/admin/events-map-page').then((m) => ({ default: m.EventsMapPage })));
const PendingUsersPage = lazy(() => import('./pages/admin/pending-users-page').then((m) => ({ default: m.PendingUsersPage })));
const ForbiddenPage = lazy(() => import('./pages/forbidden-page').then((m) => ({ default: m.ForbiddenPage })));
const LoginPage = lazy(() => import('./pages/login-page').then((m) => ({ default: m.LoginPage })));
const NotFoundPage = lazy(() => import('./pages/not-found-page').then((m) => ({ default: m.NotFoundPage })));
const AccountStatusPage = lazy(() => import('./pages/account-status-page').then((m) => ({ default: m.AccountStatusPage })));
const PoliciesPage = lazy(() => import('./pages/public/policies-page').then((m) => ({ default: m.PoliciesPage })));
const SignupPage = lazy(() => import('./pages/signup-page').then((m) => ({ default: m.SignupPage })));
const TermsPage = lazy(() => import('./pages/public/terms-page').then((m) => ({ default: m.TermsPage })));

function withSuspense(element: React.ReactElement) {
  return <Suspense fallback={<div className="loading-text">Carregando pagina...</div>}>{element}</Suspense>;
}
import './styles.css';

const routeFallback = <div className="route-loading">Carregando...</div>;

const router = createBrowserRouter([
  {
    path: '/',
    element: withSuspense(<PublicLayout />),
    children: [
      { index: true, element: <Navigate to="/login" replace /> },
      { path: 'login', element: withSuspense(<LoginPage />) },
      { path: 'signup', element: withSuspense(<SignupPage />) },
      { path: 'politicas', element: withSuspense(<PoliciesPage />) },
      { path: 'termos', element: withSuspense(<TermsPage />) },
      { path: 'conta-status/:status', element: withSuspense(<AccountStatusPage />) },
      { path: '403', element: withSuspense(<ForbiddenPage />) },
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
            element: withSuspense(<AdminLayout />),
            children: [
              { index: true, element: withSuspense(<EventsMapPage />) },
              { path: 'dashboard', element: withSuspense(<AdminHomePage />) },
              { path: 'config', element: withSuspense(<AdminConfigPage />) },
              { path: 'usuarios-pendentes', element: withSuspense(<PendingUsersPage />) },
              { path: 'acessos', element: withSuspense(<AdminAccessPage />) },
              { path: 'usuarios', element: withSuspense(<AdminUsersPage />) },
              { path: 'contatos', element: withSuspense(<AdminContactsPage />) },
              { path: 'dados', element: <Navigate to="/admin/usuarios" replace /> },
              { path: 'relatorios', element: withSuspense(<AdminReportsPage />) },
              { path: 'eventos', element: <Navigate to="/admin" replace /> },
              { path: 'eventos-legado', element: withSuspense(<AdminEventsPage />) },
            ],
          },
        ],
      },
    ],
  },
  { path: '*', element: withSuspense(<NotFoundPage />) },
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
