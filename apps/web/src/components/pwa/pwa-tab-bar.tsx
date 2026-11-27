import { useEffect, useState } from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { useCoverageCapabilities } from '../../hooks/use-coverage-capabilities';
import { listMyInvites } from '../../lib/pwa-panic-api';
import {
  showsAlertHome,
  showsChatTab,
  showsReceivedAlerts,
  showsSupportTab,
} from '../../lib/profile';

type Tab = { to: string; label: string; end?: boolean };

/** Barra inferior no padrao do APK. Chat = F2.S109. */
export function PwaTabBar() {
  const { user, apiClient, accessToken } = useAuth();
  const { data: coverage } = useCoverageCapabilities(accessToken ?? null);
  const [pendingInvites, setPendingInvites] = useState(0);

  useEffect(() => {
    let cancel = false;
    listMyInvites(apiClient)
      .then((rows) => {
        if (!cancel) setPendingInvites(rows.length);
      })
      .catch(() => {
        if (!cancel) setPendingInvites(0);
      });
    return () => {
      cancel = true;
    };
  }, [apiClient]);

  const caps = coverage.capabilities;
  const tabs: Tab[] = [];
  if (caps.panic && showsAlertHome(user)) {
    tabs.push({ to: '/pwa', label: caps.health ? 'Saúde' : 'Pânico', end: true });
  }
  if (showsReceivedAlerts(user)) tabs.push({ to: '/pwa/recebidos', label: 'Alerta' });
  // Sala Portal Pânico (≥N2) e/ou Portal SAMU (N4) — alinhado ao APK.
  if ((caps.chat || caps.samu) && showsChatTab(user)) tabs.push({ to: '/pwa/chat', label: 'Chat' });
  tabs.push({ to: '/pwa/contatos', label: 'Contatos' });
  if (showsSupportTab(user, pendingInvites)) tabs.push({ to: '/pwa/apoio', label: 'Apoio' });
  tabs.push({ to: '/pwa/configuracoes', label: 'Configurações' });

  return (
    <nav className="pwa-tabbar elemento" aria-label="Menu principal" data-maint-id="cabas1">
      <span className="maint-tag">cabas1</span>
      {tabs.map((tab) => (
        <NavLink
          key={tab.to}
          to={tab.to}
          end={tab.end}
          className={({ isActive }) => (isActive ? 'active' : undefined)}
        >
          {tab.label}
          {tab.to === '/pwa/apoio' && pendingInvites > 0 ? (
            <span className="pwa-tab-badge" aria-label={`${pendingInvites} convites`}>
              {pendingInvites}
            </span>
          ) : null}
        </NavLink>
      ))}
    </nav>
  );
}
