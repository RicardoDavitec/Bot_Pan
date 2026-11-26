import { Link, Outlet } from 'react-router-dom';

export function PublicLayout() {
  return (
    <div className="public-shell">
      <Link to="/login" className="public-brand">Safe Vida</Link>
      <Outlet />
      <footer className="public-footer">
        <Link to="/politicas">Políticas de privacidade</Link>
        <span>·</span>
        <Link to="/termos">Termos de uso</Link>
        <span>·</span>
        <Link to="/fale-conosco">Fale conosco</Link>
        <span>·</span>
        <Link to="/ajuda">Ajuda</Link>
      </footer>
    </div>
  );
}
