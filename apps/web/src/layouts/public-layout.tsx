import { Link, Outlet } from 'react-router-dom';

export function PublicLayout() {
  return (
    <div className="shell">
      <header className="topbar">
        <h1>Bot Pan Admin</h1>
        <nav>
          <Link to="/login">Login</Link>
          <Link to="/signup">Cadastro</Link>
          <a href="/politicas/" target="_blank" rel="noreferrer">
            Politicas
          </a>
          <a href="/termos/" target="_blank" rel="noreferrer">
            Termos
          </a>
        </nav>
      </header>
      <main className="card">
        <Outlet />
      </main>
    </div>
  );
}
