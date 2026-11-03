import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { PwaAlarmWatcher } from '../components/pwa/pwa-alarm-watcher';
import { PWA_CIENCIA_LIMITACOES } from '../lib/install-target';

export function PwaLayout() {
  const { user, signOut } = useAuth();

  return (
    <div className="pwa-shell">
      <header className="pwa-header">
        <Link to="/pwa" className="pwa-brand">
          <img src="/icons/icon-192.png" alt="" width={26} height={26} />
          VitaGuard
        </Link>
        <div className="pwa-header-actions">
          {user && <span className="muted pwa-user">{user.name}</span>}
          <Link to="/portal/app" className="btn btn-ghost btn-sm">
            Instalação
          </Link>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => void signOut()}>
            Sair
          </button>
        </div>
      </header>
      <p className="pwa-ciencia alert" role="note">
        {PWA_CIENCIA_LIMITACOES}
      </p>
      <main className="pwa-main">
        <PwaAlarmWatcher />
        <Outlet />
      </main>
    </div>
  );
}
