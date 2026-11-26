import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { canAccessAppReleasesAdmin, canAccessCaregiversAdmin, getAdminBranch } from '../admin/permissions';
import { useCoverageCapabilities } from '../hooks/use-coverage-capabilities';
import { isMaster as isMasterProfile } from '../lib/profile';

type AdminMobileNavProps = {
  moreOpen: boolean;
  onToggleMore: () => void;
  onCloseMore: () => void;
};

function bottomNavClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'admin-mobile-nav-item active' : 'admin-mobile-nav-item';
}

function drawerLinkClass({ isActive }: { isActive: boolean }) {
  return isActive ? 'admin-mobile-more-link active' : 'admin-mobile-more-link';
}

export function AdminMobileNav({ moreOpen, onToggleMore, onCloseMore }: AdminMobileNavProps) {
  const { user, signOut, accessToken } = useAuth();
  const isMaster = isMasterProfile(user);
  const branch = getAdminBranch(user);
  const { data: coverage } = useCoverageCapabilities(accessToken ?? null);
  const caps = coverage.capabilities;
  const showActiveOps = caps.portal.activeManagement;
  const showFullPortal = caps.portal.full;
  const showHealth = caps.health;
  const showReleasesAdmin = canAccessAppReleasesAdmin(user);

  return (
    <>
      {moreOpen && (
        <button
          type="button"
          className="admin-mobile-more-backdrop"
          aria-label="Fechar menu Mais"
          onClick={onCloseMore}
        />
      )}

      <nav className="admin-mobile-bottom-nav" aria-label="Navegacao principal">
        <NavLink to="/admin" end className={bottomNavClass} onClick={onCloseMore}>
          Eventos
        </NavLink>
        <NavLink to="/admin/estacoes" className={bottomNavClass} onClick={onCloseMore}>
          Estações
        </NavLink>
        <NavLink to="/admin/config" className={bottomNavClass} onClick={onCloseMore}>
          Config
        </NavLink>
        <button
          type="button"
          className={`admin-mobile-nav-item admin-mobile-nav-more ${moreOpen ? 'active' : ''}`}
          aria-expanded={moreOpen}
          onClick={onToggleMore}
        >
          Mais
        </button>
      </nav>

      {moreOpen && (
        <aside className="admin-mobile-more-drawer" role="dialog" aria-label="Mais opcoes">
          <div className="admin-mobile-more-header">
            <strong>Menu</strong>
            <button type="button" className="btn btn-ghost btn-sm" onClick={onCloseMore}>
              Fechar
            </button>
          </div>
          <nav className="admin-mobile-more-links">
            {showActiveOps ? (
              <NavLink to="/admin/dashboard" className={drawerLinkClass} onClick={onCloseMore}>
                Dashboard
              </NavLink>
            ) : null}
            <NavLink to="/admin/usuarios" className={drawerLinkClass} onClick={onCloseMore}>
              Usuários
            </NavLink>
            {showActiveOps ? (
              <NavLink to="/admin/usuarios-pendentes" className={drawerLinkClass} onClick={onCloseMore}>
                Usuários pendentes
              </NavLink>
            ) : null}
            <NavLink to="/admin/contatos" className={drawerLinkClass} onClick={onCloseMore}>
              Contatos
            </NavLink>
            {showHealth && canAccessCaregiversAdmin(user) ? (
              <NavLink to="/admin/cuidadores" className={drawerLinkClass} onClick={onCloseMore}>
                Cuidadores
              </NavLink>
            ) : null}
            <NavLink to="/admin/acessos" className={drawerLinkClass} onClick={onCloseMore}>
              Acessos
            </NavLink>
            {showFullPortal ? (
              <NavLink to="/admin/relatorios" className={drawerLinkClass} onClick={onCloseMore}>
                Relatórios
              </NavLink>
            ) : null}
            {showReleasesAdmin ? (
              <NavLink to="/admin/distribuicao" className={drawerLinkClass} onClick={onCloseMore}>
                Gestão de Releases
              </NavLink>
            ) : null}
            <NavLink to="/portal/app" className={drawerLinkClass} onClick={onCloseMore}>
              Portal APK
            </NavLink>
            <NavLink to="/admin/sobre" className={drawerLinkClass} onClick={onCloseMore}>
              Sobre
            </NavLink>
            <NavLink to="/admin/ajuda" className={drawerLinkClass} onClick={onCloseMore}>
              Ajuda
            </NavLink>
          </nav>
          <div className="admin-mobile-more-footer">
            {user && (
              <div className="admin-mobile-more-user">
                <strong>{user.name}</strong>
                <div className="sidebar-badges">
                  <span className={`badge ${isMaster ? 'badge-admin' : 'badge-active'}`}>
                    {isMaster ? 'Master' : 'Admin'}
                  </span>
                  {branch && (
                    <span className={`badge ${branch === 'HEALTH' ? 'badge-pending' : 'badge-active'}`}>
                      {branch}
                    </span>
                  )}
                </div>
              </div>
            )}
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => void signOut()}>
              Sair
            </button>
          </div>
        </aside>
      )}
    </>
  );
}
