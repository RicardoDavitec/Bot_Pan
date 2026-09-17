import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { SamuCruActions } from '../../components/samu/samu-cru-actions';

export function PortalHomePage() {
  const { user } = useAuth();

  return (
    <section>
      <header className="page-header">
        <h1>Bem-vindo, {user?.name}</h1>
        <p className="muted">Área autenticada do Safe Vida.</p>
      </header>

      <SamuCruActions />

      <div className="grid-cards">
        <Link to="/portal/app" className="nav-card">
          <span className="nav-card-title">Download do App</span>
          <span className="nav-card-desc">Instale a versão mais recente do aplicativo Android.</span>
        </Link>

        <Link to="/portal/documentos" className="nav-card">
          <span className="nav-card-title">Documentos Públicos</span>
          <span className="nav-card-desc">Políticas de privacidade, termos e conformidade.</span>
        </Link>
      </div>
    </section>
  );
}
