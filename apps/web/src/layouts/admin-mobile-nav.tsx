import { NavLink } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { getAdminBranch } from '../admin/permissions';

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
  const { user, signOut } = useAuth();
  const isMaster = user?.role === 'ADMIN_MASTER';
  const branch = getAdminBranch(user);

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
          Estacoes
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
            <NavLink to="/admin/dashboard" className={drawerLinkClass} onClick={onCloseMore}>
              Dashboard
            </NavLink>
            <NavLink to="/admin/usuarios" className={drawerLinkClass} onClick={onCloseMore}>
              Usuarios
            </NavLink>
            <NavLink to="/admin/usuarios-pendentes" className={drawerLinkClass} onClick={onCloseMore}>
              Usuarios pendentes
            </NavLink>
            <NavLink to="/admin/contatos" className={drawerLinkClass} onClick={onCloseMore}>
              Contatos
            </NavLink>
            <NavLink to="/admin/cuidadores" className={drawerLinkClass} onClick={onCloseMore}>
              Cuidadores
            </NavLink>
            <NavLink to="/admin/acessos" className={drawerLinkClass} onClick={onCloseMore}>
              Acessos
            </NavLink>
            <NavLink to="/admin/relatorios" className={drawerLinkClass} onClick={onCloseMore}>
              Relatorios
            </NavLink>
            <NavLink to="/admin/distribuicao" className={drawerLinkClass} onClick={onCloseMore}>
              Gestao de releases
            </NavLink>
            <NavLink to="/portal/app" className={drawerLinkClass} onClick={onCloseMore}>
              Portal APK
            </NavLink>
            <NavLink to="/admin/sobre" className={drawerLinkClass} onClick={onCloseMore}>
              Sobre
            </NavLink>
            <a
              href="/politicas/"
              target="_blank"
              rel="noreferrer"
              className="admin-mobile-more-link admin-mobile-more-link-external"
            >
              Documentos publicos
            </a>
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
