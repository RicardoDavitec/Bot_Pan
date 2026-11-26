import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { registerGoogleMapsAuthFailure } from './lib/google-maps-auth';
import { registerServiceWorker } from './lib/register-service-worker';
import { AuthProvider } from './auth/auth-context';
import { RequireAuth, RequireCapability, RequireRole } from './components/route-guards';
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
        path: 'trocar-senha',
        lazy: async () => {
          const { ChangePasswordPage } = await import('./pages/change-password-page');
          return { Component: ChangePasswordPage };
        },
      },
      {
        path: 'fale-conosco',
        lazy: async () => {
          const { FeedbackPage } = await import('./pages/public/feedback-page');
          return { Component: FeedbackPage };
        },
      },
      {
        path: 'ajuda',
        lazy: async () => {
          const { HelpManualsPage } = await import('./pages/public/help-manuals-page');
          return { Component: HelpManualsPage };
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
        element: <RequireRole allowedRoles={['OPERADOR', 'ADMIN_MASTER']} />,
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
                path: 'sobre',
                lazy: async () => {
                  const { AdminAboutPage } = await import('./pages/admin/admin-about-page');
                  return { Component: AdminAboutPage };
                },
              },
              {
                path: 'ajuda',
                lazy: async () => {
                  const { AdminHelpPage } = await import('./pages/admin/admin-help-page');
                  return { Component: AdminHelpPage };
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
              {
                path: 'cuidadores',
                lazy: async () => {
                  const { AdminCaregiversPage } = await import('./pages/admin/admin-caregivers-page');
                  return { Component: AdminCaregiversPage };
                },
              },
              {
                path: 'samu-chat',
                lazy: async () => {
                  const { AdminSamuChatPage } = await import('./pages/admin/admin-samu-chat-page');
                  return { Component: AdminSamuChatPage };
                },
              },
              {
                path: 'estacoes',
                lazy: async () => {
                  const { AdminStationsPage } = await import('./pages/admin/admin-stations-page');
                  return { Component: AdminStationsPage };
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
                element: <Navigate to="/admin" replace />,
              },
              {
                path: 'distribuicao',
                lazy: async () => {
                  const { AdminDistributionPage } = await import('./pages/admin/admin-distribution-page');
                  return { Component: AdminDistributionPage };
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/pwa',
    element: <RequireAuth />,
    children: [
      {
        element: <RequireCapability capability="portal.access" />,
        children: [
          {
            lazy: async () => {
              const { PwaLayout } = await import('./layouts/pwa-layout');
              return { Component: PwaLayout };
            },
            children: [
              {
                index: true,
                lazy: async () => {
                  const { PwaHomePage } = await import('./pages/pwa/pwa-home-page');
                  return { Component: PwaHomePage };
                },
              },
              {
                path: 'recebidos',
                lazy: async () => {
                  const { PwaReceivedPage } = await import('./pages/pwa/pwa-received-page');
                  return { Component: PwaReceivedPage };
                },
              },
              {
                path: 'recebidos/:id',
                lazy: async () => {
                  const { PwaReceivedDetailPage } = await import('./pages/pwa/pwa-received-detail-page');
                  return { Component: PwaReceivedDetailPage };
                },
              },
              {
                path: 'chat',
                lazy: async () => {
                  const { PwaChatPage } = await import('./pages/pwa/pwa-chat-page');
                  return { Component: PwaChatPage };
                },
              },
              {
                path: 'contatos',
                lazy: async () => {
                  const { PwaContactsPage } = await import('./pages/pwa/pwa-contacts-page');
                  return { Component: PwaContactsPage };
                },
              },
              {
                path: 'convites',
                lazy: async () => {
                  const { PwaInvitesPage } = await import('./pages/pwa/pwa-invites-page');
                  return { Component: PwaInvitesPage };
                },
              },
              {
                path: 'instalar',
                lazy: async () => {
                  const { PwaInstallPage } = await import('./pages/pwa/pwa-install-page');
                  return { Component: PwaInstallPage };
                },
              },
              {
                path: 'apoio',
                lazy: async () => {
                  const { PwaSupportPage } = await import('./pages/pwa/pwa-support-page');
                  return { Component: PwaSupportPage };
                },
              },
              {
                path: 'configuracoes',
                lazy: async () => {
                  const { PwaSettingsPage } = await import('./pages/pwa/pwa-settings-page');
                  return { Component: PwaSettingsPage };
                },
              },
              {
                path: 'historico',
                lazy: async () => {
                  const { PwaHistoryPage } = await import('./pages/pwa/pwa-history-page');
                  return { Component: PwaHistoryPage };
                },
              },
              {
                path: 'historico/:id',
                lazy: async () => {
                  const { PwaHistoryDetailPage } = await import('./pages/pwa/pwa-history-detail-page');
                  return { Component: PwaHistoryDetailPage };
                },
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '/portal',
    element: <RequireAuth />,
    children: [
      {
        element: <RequireCapability capability="portal.access" />,
        children: [
          {
            lazy: async () => {
              const { PortalLayout } = await import('./layouts/portal-layout');
              return { Component: PortalLayout };
            },
            children: [
              {
                index: true,
                lazy: async () => {
                  const { PortalHomePage } = await import('./pages/portal/portal-home-page');
                  return { Component: PortalHomePage };
                },
              },
              {
                path: 'app',
                lazy: async () => {
                  const { AppDownloadPage } = await import('./pages/portal/app-download-page');
                  return { Component: AppDownloadPage };
                },
              },
              {
                element: <RequireCapability capability="portal.documents" />,
                children: [
                  {
                    path: 'documentos',
                    lazy: async () => {
                      const { PortalDocumentsPage } = await import('./pages/portal/documents-page');
                      return { Component: PortalDocumentsPage };
                    },
                  },
                ],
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

registerGoogleMapsAuthFailure();
registerServiceWorker();

createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AuthProvider>
      <React.Suspense fallback={routeFallback}>
        <RouterProvider router={router} />
      </React.Suspense>
    </AuthProvider>
  </React.StrictMode>,
);
