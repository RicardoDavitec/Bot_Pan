import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import {
  canAccessAppReleasesAdmin,
  canAccessCaregiversAdmin,
  canAccessGlobalConfig,
  getAdminBranch,
} from '../admin/permissions';
import { adminBranchLabel } from '../lib/operator-profiles';
import { setupEmergencyAlarmUnlock } from '../admin/emergency-alarm';
import { useBreakpoint } from '../hooks/use-breakpoint';
import { useCoverageCapabilities } from '../hooks/use-coverage-capabilities';
import { AdminMobileNav } from './admin-mobile-nav';
import { uiGlyph } from '../lib/ui-glyphs';
import { SamuIntegrationBadge } from '../components/admin/samu-integration-badge';
import { WEB_PANEL } from '../lib/about';
import { COVERAGE_N1_PANEL_BANNER } from '../lib/coverage-capabilities';
import { isMaster as isMasterProfile } from '../lib/profile';

function NavGroup({
  label,
  children,
  defaultOpen = false,
}: {
  label: string;
  children: React.ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="sidebar-group">
      <button
        className="sidebar-group-toggle"
        onClick={() => setOpen((v) => !v)}
        type="button"
        aria-expanded={open}
      >
        <span>{label}</span>
        <span className="sidebar-chevron">{open ? uiGlyph('disclosureOpen') : uiGlyph('disclosureClosed')}</span>
      </button>
      {open && <div className="sidebar-group-items">{children}</div>}
    </div>
  );
}

export function AdminLayout() {
  const { user, signOut, apiClient, accessToken } = useAuth();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [clientIp, setClientIp] = useState('…');
  const [now, setNow] = useState(() => new Date());
  const breakpoint = useBreakpoint();
  const isMobileShell = breakpoint === 'mobile';
  const location = useLocation();
  const { data: coverage } = useCoverageCapabilities(accessToken ?? null);
  const caps = coverage.capabilities;
  const showActiveOps = caps.portal.activeManagement;
  const showFullPortal = caps.portal.full;
  const showHealth = caps.health;
  const showSamu = caps.samu;
  const showReleasesAdmin = canAccessAppReleasesAdmin(user);

  useEffect(() => setupEmergencyAlarmUnlock(), []);
  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 1000);
    return () => window.clearInterval(id);
  }, []);
  useEffect(() => {
    apiClient
      .request<{ ip: string }>('/auth/client-info')
      .then((row) => setClientIp(row.ip))
      .catch(() => setClientIp('n/d'));
  }, [apiClient]);
  useEffect(() => {
    setMoreOpen(false);
  }, [location.pathname]);

  const isMaster = isMasterProfile(user);
  const branch = getAdminBranch(user);
  const navClass = ({ isActive }: { isActive: boolean }) =>
    (isActive ? 'sidebar-link active' : 'sidebar-link');

  return (
    <div className={`admin-shell ${isMobileShell ? 'admin-shell--mobile-nav' : ''}`}>
      {!isMobileShell && (
      <div className={`elemento sidebar-frame ${sidebarCollapsed ? 'collapsed' : ''}`} data-maint-id="qmenu1">
      <aside className={`admin-sidebar ${sidebarCollapsed ? 'collapsed' : ''}`}>
        <button
          type="button"
          className="admin-sidebar-toggle"
          onClick={() => setSidebarCollapsed((prev) => !prev)}
          title={sidebarCollapsed ? 'Expandir menu' : 'Recolher menu'}
          aria-label={sidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'}
        >
          <span aria-hidden>{sidebarCollapsed ? uiGlyph('panelExpand') : uiGlyph('panelCollapse')}</span>
        </button>

        <Link to="/admin" className="admin-brand">{sidebarCollapsed ? 'SV' : 'Safe Vida'}</Link>
        {!sidebarCollapsed && (
          <div className="sidebar-panel-version">{WEB_PANEL.version}</div>
        )}

        {!sidebarCollapsed && (
          <>
            <nav className="sidebar-nav">
              <NavLink to="/admin" end className={navClass}>
                Eventos ao Vivo
              </NavLink>

              {showActiveOps ? (
                <NavLink to="/admin/dashboard" className={navClass}>
                  Dashboard
                </NavLink>
              ) : null}

              <NavGroup label="Cadastro" defaultOpen>
                <NavLink to="/admin/usuarios" className={navClass}>
                  Usuários
                </NavLink>
                {showActiveOps ? (
                  <NavLink to="/admin/usuarios-pendentes" className={navClass}>
                    Usuários Pendentes de Aprovação
                  </NavLink>
                ) : null}
                <NavLink to="/admin/contatos" className={navClass}>
                  Contatos
                </NavLink>
                {showHealth && canAccessCaregiversAdmin(user) ? (
                  <NavLink to="/admin/cuidadores" className={navClass}>
                    Cuidadores
                  </NavLink>
                ) : null}
                {showSamu ? (
                  <NavLink to="/admin/samu-chat" className={navClass}>
                    Chat SAMU
                  </NavLink>
                ) : null}
                <NavLink to="/admin/estacoes" className={navClass}>
                  Estações
                </NavLink>
                <NavLink to="/admin/acessos" className={navClass}>
                  Acessos
                </NavLink>
              </NavGroup>

              {showFullPortal ? (
                <NavGroup label="Relatórios">
                  <NavLink to="/admin/relatorios" className={navClass}>
                    Relatórios
                  </NavLink>
                </NavGroup>
              ) : null}

              <NavGroup label="Distribuição" defaultOpen>
                {showReleasesAdmin ? (
                  <NavLink to="/admin/distribuicao" className={navClass}>
                    Gestão de Releases
                  </NavLink>
                ) : null}
                <NavLink to="/portal/app" className={navClass}>
                  Portal de Download (APK)
                </NavLink>
              </NavGroup>

              {canAccessGlobalConfig(user) ? (
                <NavLink to="/admin/config" className={navClass}>
                  Configurações
                </NavLink>
              ) : null}

              <NavLink to="/admin/sobre" className={navClass}>
                Sobre
              </NavLink>
              <NavLink to="/admin/ajuda" className={navClass}>
                Ajuda
              </NavLink>
            </nav>

            <div className="sidebar-footer">
              {user && (
                <div className="sidebar-user-info">
                  <strong className="sidebar-user-name">{user.name}</strong>
                  <div className="sidebar-badges">
                    <span className={`badge ${isMaster ? 'badge-admin' : 'badge-active'}`}>
                      {isMaster ? 'Master' : adminBranchLabel(branch) || 'Admin'}
                    </span>
                    {branch && branch !== 'MASTER' ? (
                      <span className={`badge ${branch === 'HEALTH' ? 'badge-pending' : 'badge-active'}`}>
                        {adminBranchLabel(branch)}
                      </span>
                    ) : null}
                    <SamuIntegrationBadge />
                  </div>
                </div>
              )}
              <button
                className="btn btn-ghost btn-sm sidebar-logout"
                onClick={() => void signOut()}
                type="button"
              >
                Sair
              </button>
            </div>
          </>
        )}
      </aside>
      <span className="maint-tag">qmenu1</span>
      </div>
      )}

      <div className="admin-content">
        <main className="admin-main">
          {coverage.level === 1 ? (
            <div className="alert alert-warning" style={{ margin: '12px 16px 0' }}>
              {COVERAGE_N1_PANEL_BANNER}
            </div>
          ) : null}
          <Outlet />
        </main>
        <footer className="admin-session-footer">
          <span>IP: {clientIp}</span>
          <span>{user?.name ?? user?.email ?? ''}</span>
          <span>
            {now.toLocaleDateString('pt-BR')} {now.toLocaleTimeString('pt-BR')}
          </span>
        </footer>
      </div>

      {isMobileShell && (
        <AdminMobileNav
          moreOpen={moreOpen}
          onToggleMore={() => setMoreOpen((prev) => !prev)}
          onCloseMore={() => setMoreOpen(false)}
        />
      )}
    </div>
  );
}
