import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { PWA_CIENCIA_LIMITACOES } from '../../lib/install-target';
import { canTriggerOwnAlert } from '../../lib/profile';

/** Configuracoes: nome, Sair, Instalar e ciencia (F2.S108.P1). */
export function PwaSettingsPage() {
  const { user, signOut } = useAuth();
  const showHistory = canTriggerOwnAlert(user);

  return (
    <section>
      <header className="page-header">
        <h1>Configurações</h1>
        {user && <p className="muted">{user.name}</p>}
      </header>

      <div className="card">
        <h2>Conta</h2>
        <p className="muted">{user?.email}</p>
        <div className="pwa-received-actions">
          <button type="button" className="btn btn-ghost" onClick={() => void signOut()}>
            Sair
          </button>
          {showHistory && (
            <Link className="btn btn-ghost" to="/pwa/historico">
              Histórico de alertas
            </Link>
          )}
        </div>
      </div>

      <nav className="pwa-home-nav card" aria-label="Instalacao">
        <h2>Instalar</h2>
        <ul>
          <li>
            <Link to="/pwa/instalar">Instalar (celular, tablet ou computador)</Link>
          </li>
          <li>
            <Link to="/portal/app">Instalação (APK / PWA)</Link>
          </li>
        </ul>
      </nav>

      <p className="muted">{PWA_CIENCIA_LIMITACOES}</p>
    </section>
  );
}
