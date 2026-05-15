import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { getAdminBranch } from '../admin/permissions';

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
        <span className="sidebar-chevron">{open ? '▾' : '▸'}</span>
      </button>
      {open && <div className="sidebar-group-items">{children}</div>}
    </div>
  );
}

export function AdminLayout() {
  const { user, signOut } = useAuth();
  const isMaster = user?.role === 'ADMIN_MASTER';
  const branch = getAdminBranch(user);

  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link to="/admin" className="admin-brand">Safe Vida</Link>

        <nav className="sidebar-nav">
          <NavLink to="/admin" end className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Painel
          </NavLink>

          <NavGroup label="Cadastro" defaultOpen>
            <NavLink to="/admin/usuarios" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              Usuários
            </NavLink>
            <NavLink to="/admin/usuarios-pendentes" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              Pendentes
            </NavLink>
            <NavLink to="/admin/contatos" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              Contatos
            </NavLink>
            <NavLink to="/admin/acessos" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              Acessos
            </NavLink>
          </NavGroup>

          <NavLink to="/admin/eventos" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
            Eventos ao Vivo
          </NavLink>

          <NavGroup label="Relatórios">
            <NavLink to="/admin/relatorios" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              Relatórios
            </NavLink>
          </NavGroup>

          <NavGroup label="Configurações">
            <NavLink to="/admin/config" className={({ isActive }) => isActive ? 'sidebar-link active' : 'sidebar-link'}>
              Configurações
            </NavLink>
          </NavGroup>

          <a
            href="/politicas/"
            target="_blank"
            rel="noreferrer"
            className="sidebar-link sidebar-link-external"
          >
            Documentos Públicos ↗
          </a>
        </nav>

        <div className="sidebar-footer">
          {user && (
            <div className="sidebar-user-info">
              <strong className="sidebar-user-name">{user.name}</strong>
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
          <button
            className="btn btn-ghost btn-sm sidebar-logout"
            onClick={() => void signOut()}
            type="button"
          >
            Sair
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <Outlet />
      </main>
    </div>
  );
}
