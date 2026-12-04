import React from 'react';
import { createRoot } from 'react-dom/client';
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom';
import { registerGoogleMapsAuthFailure } from './lib/google-maps-auth';
import { registerServiceWorker } from './lib/register-service-worker';
import { AuthProvider } from './auth/auth-context';
import { RequireAuth, RequireCapability, RequireRole } from './components/route-guards';
import './styles.css';
import { aplicarExibicaoCodigos } from './components/maint-toggle';

aplicarExibicaoCodigos();

function comCodigo(codigo: string, Pagina: React.ComponentType) {
  function Marcada() {
    return (
      <div className="elemento elemento-painel" data-maint-id={codigo}>
        <div className="elemento-painel-corpo">
          <Pagina />
        </div>
        <span className="maint-tag">{codigo}</span>
      </div>
    );
  }
  Marcada.displayName = codigo;
  return Marcada;
}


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
          return { Component: comCodigo('plogi1', LoginPage) };
        },
      },
      {
        path: 'signup',
        lazy: async () => {
          const { SignupPage } = await import('./pages/signup-page');
          return { Component: comCodigo('pcada1', SignupPage) };
        },
      },
      {
        path: 'trocar-senha',
        lazy: async () => {
          const { ChangePasswordPage } = await import('./pages/change-password-page');
          return { Component: comCodigo('psenh1', ChangePasswordPage) };
        },
      },
      {
        path: 'fale-conosco',
        lazy: async () => {
          const { FeedbackPage } = await import('./pages/public/feedback-page');
          return { Component: comCodigo('pfale1', FeedbackPage) };
        },
      },
      {
        path: 'ajuda',
        lazy: async () => {
          const { HelpManualsPage } = await import('./pages/public/help-manuals-page');
          return { Component: comCodigo('pajud1', HelpManualsPage) };
        },
      },
      {
        path: 'politicas',
        lazy: async () => {
          const { PoliciesPage } = await import('./pages/public/policies-page');
          return { Component: comCodigo('ppoli1', PoliciesPage) };
        },
      },
      {
        path: 'termos',
        lazy: async () => {
          const { TermsPage } = await import('./pages/public/terms-page');
          return { Component: comCodigo('pterm1', TermsPage) };
        },
      },
      {
        path: 'conta-status/:status',
        lazy: async () => {
          const { AccountStatusPage } = await import('./pages/account-status-page');
          return { Component: comCodigo('pstat1', AccountStatusPage) };
        },
      },
      {
        path: '403',
        lazy: async () => {
          const { ForbiddenPage } = await import('./pages/forbidden-page');
          return { Component: comCodigo('pneg1', ForbiddenPage) };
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
                  return { Component: comCodigo('pmapa1', EventsMapPage) };
                },
              },
              {
                path: 'dashboard',
                lazy: async () => {
                  const { AdminHomePage } = await import('./pages/admin/admin-home-page');
                  return { Component: comCodigo('phome1', AdminHomePage) };
                },
              },
              {
                path: 'config',
                lazy: async () => {
                  const { AdminConfigPage } = await import('./pages/admin/admin-config-page');
                  return { Component: comCodigo('pconf1', AdminConfigPage) };
                },
              },
              {
                path: 'sobre',
                lazy: async () => {
                  const { AdminAboutPage } = await import('./pages/admin/admin-about-page');
                  return { Component: comCodigo('psobr1', AdminAboutPage) };
                },
              },
              {
                path: 'ajuda',
                lazy: async () => {
                  const { AdminHelpPage } = await import('./pages/admin/admin-help-page');
                  return { Component: comCodigo('pajud2', AdminHelpPage) };
                },
              },
              {
                path: 'usuarios-pendentes',
                lazy: async () => {
                  const { PendingUsersPage } = await import('./pages/admin/pending-users-page');
                  return { Component: comCodigo('ppend1', PendingUsersPage) };
                },
              },
              {
                path: 'acessos',
                lazy: async () => {
                  const { AdminAccessPage } = await import('./pages/admin/admin-access-page');
                  return { Component: comCodigo('pacs1', AdminAccessPage) };
                },
              },
              {
                path: 'usuarios',
                lazy: async () => {
                  const { AdminUsersPage } = await import('./pages/admin/admin-users-page');
                  return { Component: comCodigo('pusua1', AdminUsersPage) };
                },
              },
              {
                path: 'contatos',
                lazy: async () => {
                  const { AdminContactsPage } = await import('./pages/admin/admin-contacts-page');
                  return { Component: comCodigo('pctat1', AdminContactsPage) };
                },
              },
              {
                path: 'cuidadores',
                lazy: async () => {
                  const { AdminCaregiversPage } = await import('./pages/admin/admin-caregivers-page');
                  return { Component: comCodigo('pcuid1', AdminCaregiversPage) };
                },
              },
              {
                path: 'samu-chat',
                lazy: async () => {
                  const { AdminSamuChatPage } = await import('./pages/admin/admin-samu-chat-page');
                  return { Component: comCodigo('pchat1', AdminSamuChatPage) };
                },
              },
              {
                path: 'estacoes',
                lazy: async () => {
                  const { AdminStationsPage } = await import('./pages/admin/admin-stations-page');
                  return { Component: comCodigo('pest1', AdminStationsPage) };
                },
              },
              { path: 'dados', element: <Navigate to="/admin/usuarios" replace /> },
              {
                path: 'relatorios',
                lazy: async () => {
                  const { AdminReportsPage } = await import('./pages/admin/admin-reports-page');
                  return { Component: comCodigo('prela1', AdminReportsPage) };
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
                  return { Component: comCodigo('pdist1', AdminDistributionPage) };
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
                  return { Component: comCodigo('psoco1', PwaHomePage) };
                },
              },
              {
                path: 'recebidos',
                lazy: async () => {
                  const { PwaReceivedPage } = await import('./pages/pwa/pwa-received-page');
                  return { Component: comCodigo('precb1', PwaReceivedPage) };
                },
              },
              {
                path: 'recebidos/:id',
                lazy: async () => {
                  const { PwaReceivedDetailPage } = await import('./pages/pwa/pwa-received-detail-page');
                  return { Component: comCodigo('precb2', PwaReceivedDetailPage) };
                },
              },
              {
                path: 'chat',
                lazy: async () => {
                  const { PwaChatPage } = await import('./pages/pwa/pwa-chat-page');
                  return { Component: comCodigo('pchat2', PwaChatPage) };
                },
              },
              {
                path: 'contatos',
                lazy: async () => {
                  const { PwaContactsPage } = await import('./pages/pwa/pwa-contacts-page');
                  return { Component: comCodigo('pctat2', PwaContactsPage) };
                },
              },
              {
                path: 'convites',
                lazy: async () => {
                  const { PwaInvitesPage } = await import('./pages/pwa/pwa-invites-page');
                  return { Component: comCodigo('pconv1', PwaInvitesPage) };
                },
              },
              {
                path: 'instalar',
                lazy: async () => {
                  const { PwaInstallPage } = await import('./pages/pwa/pwa-install-page');
                  return { Component: comCodigo('pinst1', PwaInstallPage) };
                },
              },
              {
                path: 'apoio',
                lazy: async () => {
                  const { PwaSupportPage } = await import('./pages/pwa/pwa-support-page');
                  return { Component: comCodigo('psupo1', PwaSupportPage) };
                },
              },
              {
                path: 'configuracoes',
                lazy: async () => {
                  const { PwaSettingsPage } = await import('./pages/pwa/pwa-settings-page');
                  return { Component: comCodigo('pcfpa1', PwaSettingsPage) };
                },
              },
              {
                path: 'historico',
                lazy: async () => {
                  const { PwaHistoryPage } = await import('./pages/pwa/pwa-history-page');
                  return { Component: comCodigo('phist1', PwaHistoryPage) };
                },
              },
              {
                path: 'historico/:id',
                lazy: async () => {
                  const { PwaHistoryDetailPage } = await import('./pages/pwa/pwa-history-detail-page');
                  return { Component: comCodigo('phist2', PwaHistoryDetailPage) };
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
                  return { Component: comCodigo('pport1', PortalHomePage) };
                },
              },
              {
                path: 'app',
                lazy: async () => {
                  const { AppDownloadPage } = await import('./pages/portal/app-download-page');
                  return { Component: comCodigo('pdown1', AppDownloadPage) };
                },
              },
              {
                element: <RequireCapability capability="portal.documents" />,
                children: [
                  {
                    path: 'documentos',
                    lazy: async () => {
                      const { PortalDocumentsPage } = await import('./pages/portal/documents-page');
                      return { Component: comCodigo('pdocu1', PortalDocumentsPage) };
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
    path: '/alerta/:id',
    lazy: async () => {
      const { AlertOpenPage } = await import('./pages/public/alert-open-page');
      return { Component: AlertOpenPage };
    },
  },
  {
    path: '*',
    lazy: async () => {
      const { NotFoundPage } = await import('./pages/not-found-page');
      return { Component: comCodigo('pnao1', NotFoundPage) };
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
