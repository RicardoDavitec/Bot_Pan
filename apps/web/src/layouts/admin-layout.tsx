import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { getAdminBranch } from '../admin/permissions';

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const isMaster = user?.role === 'ADMIN_MASTER';
  const branch = getAdminBranch(user);

  return (
    <div className="admin-shell">
      <header className="admin-topbar">
        <Link to="/admin" className="admin-brand">Safe Vida</Link>
        <nav className="admin-nav">
          <NavLink to="/admin" end>Painel</NavLink>
          <NavLink to="/admin/acessos">Acessos</NavLink>
          <NavLink to="/admin/usuarios">Usuários</NavLink>
          <NavLink to="/admin/contatos">Contatos</NavLink>
          <NavLink to="/admin/relatorios">Relatórios</NavLink>
          <NavLink to="/admin/config">Configurações</NavLink>
          <NavLink to="/admin/usuarios-pendentes">Usuários Pendentes</NavLink>
          <a href="/politicas/" target="_blank" rel="noreferrer">Documentos Públicos</a>
        </nav>
        <div className="admin-user">
          {user && (
            <>
              <strong>{user.name}</strong>
              <span className={`badge ${isMaster ? 'badge-admin' : 'badge-active'}`}>
                {isMaster ? 'Administrador Master' : 'Administrador'}
              </span>
              {branch && (
                <span className={`badge ${branch === 'HEALTH' ? 'badge-pending' : 'badge-active'}`}>
                  {branch}
                </span>
              )}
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
