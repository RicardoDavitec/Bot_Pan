import { useEffect, useState } from 'react';
import { Link, Outlet } from 'react-router-dom';
import { useAuth } from '../auth/auth-context';
import { PwaAlarmWatcher } from '../components/pwa/pwa-alarm-watcher';
import { PwaTabBar } from '../components/pwa/pwa-tab-bar';
import {
  applyPwaDocumentTitle,
  PWA_DEFAULT_APP_TITLE,
  readPwaCamouflageEnabled,
} from '../lib/pwa-camouflage';
import { PWA_CAMOUFLAGE_APP_NAME } from '../lib/pwa-camouflage-copy';
import { PWA_CIENCIA_LIMITACOES } from '../lib/install-target';

export function PwaLayout() {
  const { user, signOut } = useAuth();
  const [camouflage, setCamouflage] = useState(() => readPwaCamouflageEnabled());

  useEffect(() => {
    const sync = () => {
      const on = readPwaCamouflageEnabled();
      setCamouflage(on);
      applyPwaDocumentTitle(on);
    };
    sync();
    window.addEventListener('pwa-camouflage-changed', sync);
    return () => window.removeEventListener('pwa-camouflage-changed', sync);
  }, []);

  const brandName = camouflage ? PWA_CAMOUFLAGE_APP_NAME : PWA_DEFAULT_APP_TITLE;

  return (
    <div className="pwa-shell">
      <header className="pwa-header">
        <Link to="/pwa" className="pwa-brand">
          <img src="/icons/icon-192.png" alt="" width={26} height={26} />
          {brandName}
        </Link>
        <div className="pwa-header-actions">
          {user && <span className="muted pwa-user">{user.name}</span>}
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
      <PwaTabBar />
    </div>
  );
}
