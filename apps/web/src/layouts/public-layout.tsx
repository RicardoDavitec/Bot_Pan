import { Link, Outlet } from 'react-router-dom';

export function PublicLayout() {
  return (
    <div className="public-shell">
      <Link to="/login" className="public-brand">⚡ Bot Pan</Link>
      <Outlet />
      <footer className="public-footer">
        <Link to="/politicas">Políticas de privacidade</Link>
        <span>·</span>
        <Link to="/termos">Termos de uso</Link>
      </footer>
    </div>
  );
}
