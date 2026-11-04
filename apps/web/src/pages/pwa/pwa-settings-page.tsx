import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { PWA_CIENCIA_LIMITACOES } from '../../lib/install-target';
import { canTriggerOwnAlert } from '../../lib/profile';

type DeviceRow = {
  id: string;
  platform?: string;
  appVersion?: string | null;
  deviceName?: string | null;
  lastSeenAt?: string | null;
};

/** Configuracoes P1 + senha/dados/dispositivos (F2.S108.P2). */
export function PwaSettingsPage() {
  const { user, apiClient, signOut, reloadUser } = useAuth();
  const showHistory = canTriggerOwnAlert(user);

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const loadDevices = useCallback(async () => {
    try {
      setDevices(await apiClient.request<DeviceRow[]>('/devices'));
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao listar dispositivos');
    }
  }, [apiClient]);

  useEffect(() => {
    void loadDevices();
  }, [loadDevices]);

  useEffect(() => {
    setName(user?.name ?? '');
  }, [user?.name]);

  async function onSaveProfile(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiClient.request('/auth/me', {
        method: 'PATCH',
        body: JSON.stringify({ name: name.trim() }),
      });
      await reloadUser();
      setNotice('Dados atualizados.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao salvar dados');
    } finally {
      setBusy(false);
    }
  }

  async function onChangePassword(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      await apiClient.request('/auth/change-password', {
        method: 'POST',
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword('');
      setNewPassword('');
      setNotice('Senha alterada.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Falha ao alterar senha');
    } finally {
      setBusy(false);
    }
  }

  return (
    <section>
      <header className="page-header">
        <h1>Configurações</h1>
        {user && <p className="muted">{user.name}</p>}
      </header>

      {error && <div className="alert alert-error">{error}</div>}
      {notice && <div className="alert">{notice}</div>}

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

      <div className="card">
        <h2>Dados pessoais</h2>
        <form className="pwa-invite-form" onSubmit={(e) => void onSaveProfile(e)}>
          <label>
            Nome
            <input value={name} onChange={(ev) => setName(ev.target.value)} maxLength={120} required />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            Salvar nome
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Trocar senha</h2>
        <form className="pwa-invite-form" onSubmit={(e) => void onChangePassword(e)}>
          <label>
            Senha atual
            <input
              type="password"
              value={currentPassword}
              onChange={(ev) => setCurrentPassword(ev.target.value)}
              required
            />
          </label>
          <label>
            Nova senha
            <input
              type="password"
              value={newPassword}
              onChange={(ev) => setNewPassword(ev.target.value)}
              required
              minLength={8}
            />
          </label>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            Alterar senha
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Dispositivos</h2>
        {devices.length === 0 ? (
          <p className="muted">Nenhum dispositivo listado.</p>
        ) : (
          <ul className="pwa-received-list">
            {devices.map((d) => (
              <li key={d.id}>
                <strong>{d.deviceName || d.platform || 'Dispositivo'}</strong>
                <div className="muted">
                  {d.platform || '-'} · app {d.appVersion || '-'}
                  {d.lastSeenAt ? ` · ${new Date(d.lastSeenAt).toLocaleString('pt-BR')}` : ''}
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="muted">{PWA_CIENCIA_LIMITACOES}</p>
    </section>
  );
}
