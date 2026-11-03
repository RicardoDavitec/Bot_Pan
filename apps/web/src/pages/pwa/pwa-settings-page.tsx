import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { PWA_CIENCIA_LIMITACOES } from '../../lib/install-target';

/** Instalacao sai da home e fica nesta aba (F2.S105.P4). */
export function PwaSettingsPage() {
  const { user } = useAuth();

  return (
    <section>
      <header className="page-header">
        <h1>Configurações</h1>
        {user && <p className="muted">{user.name}</p>}
      </header>

      <nav className="pwa-home-nav card" aria-label="Instalacao">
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
