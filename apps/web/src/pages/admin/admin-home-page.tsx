import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';

export function AdminHomePage() {
  const { user } = useAuth();

  return (
    <>
      <div className="page-header">
        <h2>Painel Administrativo</h2>
        <p>Bem-vindo, <strong>{user?.name}</strong>. Selecione uma funcionalidade abaixo.</p>
      </div>
      <div className="grid-cards">
        <Link to="/admin/config" className="nav-card">
          <span className="nav-card-icon">⚙️</span>
          <span className="nav-card-title">Configurações do Sistema</span>
          <span className="nav-card-desc">
            Gerencie parâmetros de tokens, expiração de senha e segurança.
          </span>
        </Link>
        <Link to="/admin/usuarios-pendentes" className="nav-card">
          <span className="nav-card-icon">👥</span>
          <span className="nav-card-title">Usuários Pendentes</span>
          <span className="nav-card-desc">
            Aprove ou rejeite solicitações de acesso administrativo.
          </span>
        </Link>
      </div>
    </>
  );
}
