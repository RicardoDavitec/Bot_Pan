import { FormEvent, useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../auth/auth-context';
import { PWA_CIENCIA_LIMITACOES } from '../../lib/install-target';
import { canTriggerOwnAlert } from '../../lib/profile';
import {
  PWA_CAMOUFLAGE_STORAGE_KEY,
  readPwaCamouflageEnabled,
  writePwaCamouflageEnabled,
} from '../../lib/pwa-camouflage';
import { PWA_CAMOUFLAGE_APP_NAME } from '../../lib/pwa-camouflage-copy';
import { AjudaIcone } from '../../components/ajuda-icone';
import { MaintToggle } from '../../components/maint-toggle';

type DeviceRow = {
  id: string;
  platform?: string;
  appVersion?: string | null;
  deviceName?: string | null;
  lastSeenAt?: string | null;
};

/** Configurações P1 + senha/dados/dispositivos (F2.S108.P2). */
export function PwaSettingsPage() {
  const { user, apiClient, signOut, reloadUser } = useAuth();
  const showHistory = canTriggerOwnAlert(user);

  const [name, setName] = useState(user?.name ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [devices, setDevices] = useState<DeviceRow[]>([]);
  const [camouflage, setCamouflage] = useState(() => readPwaCamouflageEnabled());
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function onToggleCamouflage(next: boolean) {
    writePwaCamouflageEnabled(next);
    setCamouflage(next);
    window.dispatchEvent(new Event('pwa-camouflage-changed'));
    setNotice(
      next
        ? `Modo camuflado ligado: a tela simula ${PWA_CAMOUFLAGE_APP_NAME}. Contatos e a central vêem que você está camuflado.`
        : 'Modo camuflado desligado. A tela volta ao pedido de socorro.',
    );
  }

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
        <h1>Configurações <AjudaIcone id="config-endereco" respeitarCamuflagem /></h1>
        {user && <p className="muted">{user.name}</p>}
      </header>
      <div className="card">
        <h2>Identificação para manutenção</h2>
        <MaintToggle />
      </div>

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

      <nav className="pwa-home-nav card" aria-label="Instalação">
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

      {showHistory && (
        <div className="card">
          <h2>Modo camuflado</h2>
          <p className="muted">
            Disfarça a tela do titular (simulacro {PWA_CAMOUFLAGE_APP_NAME}). Contatos, cuidadores e
            operadores são avisados de que o acionamento foi em modo camuflado. Não troca o ícone do
            atalho (só o APK Android faz isso). Preferência salva em {PWA_CAMOUFLAGE_STORAGE_KEY}.
          </p>
          <label className="pwa-camouflage-toggle">
            <input
              type="checkbox"
              checked={camouflage}
              onChange={(ev) => onToggleCamouflage(ev.target.checked)}
            />
            <span>Usar modo camuflado ao pedir socorro</span>
          </label>
        </div>
      )}

      <div className="card">
        <h2>Dados pessoais</h2>
        <form className="pwa-invite-form elemento" onSubmit={(e) => void onSaveProfile(e)} data-maint-id="edado1">
          <span className="maint-tag">edado1</span>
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
        <form className="pwa-invite-form elemento" onSubmit={(e) => void onChangePassword(e)} data-maint-id="esen2">
          <span className="maint-tag">esen2</span>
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
      {camouflage ? null : (
        <p>
          <Link to="/ajuda">Ajuda</Link>
        </p>
      )}
    </section>
  );
}
