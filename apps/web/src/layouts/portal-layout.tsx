import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { hasCapability } from '../lib/permissions';

export function PortalLayout() {
  const { user, signOut } = useAuth();
  const navClass = ({ isActive }: { isActive: boolean }) =>
    (isActive ? 'sidebar-link active' : 'sidebar-link');

  return (
    <div className="admin-shell portal-shell">
      <div className="elemento sidebar-frame" data-maint-id="qmenu2">
      <aside className="admin-sidebar">
        <Link to="/portal" className="admin-brand">Safe Vida</Link>

        <nav className="sidebar-nav">
          <NavLink to="/portal/app" className={navClass}>
            Download do App
          </NavLink>
          <NavLink to="/ajuda" className={navClass}>
            Ajuda
          </NavLink>

          {hasCapability(user, 'portal.documents') && (
            <NavLink to="/portal/documentos" className={navClass}>
              Documentos Públicos
            </NavLink>
          )}

          {hasCapability(user, 'admin.panel') && (
            <NavLink to="/admin" className={navClass}>
              Painel Administrativo
            </NavLink>
          )}
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="sidebar-user-info">
              <strong className="sidebar-user-name">{user.name}</strong>
                  <div className="sidebar-badges">
                    <span className={`badge ${hasCapability(user, 'admin.panel') ? 'badge-admin' : 'badge-active'}`}>
                      {hasCapability(user, 'admin.panel') ? 'Admin' : 'Usuário'}
                    </span>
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
      </aside>
      <span className="maint-tag">qmenu2</span>
      </div>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
