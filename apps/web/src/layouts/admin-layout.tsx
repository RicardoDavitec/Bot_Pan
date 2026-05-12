import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const isMaster = user?.role === 'ADMIN_MASTER';

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Link to="/admin" className="admin-brand">⚡ Bot Pan</Link>
        <nav className="admin-nav">
          <NavLink to="/admin" end>Painel</NavLink>
          <NavLink to="/admin/config">Configurações</NavLink>
          <NavLink to="/admin/usuarios-pendentes">Usuários Pendentes</NavLink>
        </nav>
        <div className="admin-user">
          {user && (
            <>
              <strong>{user.name}</strong>
              <span className={`badge ${isMaster ? 'badge-admin' : 'badge-active'}`}>
                {isMaster ? 'Master' : 'Admin'}
              </span>
            </>
          )}
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => void signOut()}
            type="button"
          >
            Sair
          </button>
        </div>
      </header>
      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
