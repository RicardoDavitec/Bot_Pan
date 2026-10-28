import { useMemo, useState } from 'react';
import { getWebPushCapability, tryWebPushOptIn } from '../../lib/pwa-web-push';

export function PwaPushOptIn() {
  const initial = useMemo(() => getWebPushCapability(), []);
  const [cap] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onEnable() {
    setBusy(true);
    setMessage(null);
    const result = await tryWebPushOptIn();
    setMessage(result.ok ? `Notificacoes web ativas (${result.endpoint.slice(0, 48)}…).` : result.message);
    setBusy(false);
  }

  return (
    <div className="card">
      <h2>Notificações no navegador (opcional)</h2>
      <p className="muted">
        Best-effort. O SMS do backend continua sendo o canal de verdade. O aplicativo Android (APK)
        usa Expo/FCM e não é alterado por esta opção.
      </p>
      <ul className="muted pwa-push-meta">
        <li>Suporte: {cap.supported ? 'sim' : 'não'}</li>
        <li>Permissão: {cap.permission}</li>
        <li>Modo app (standalone): {cap.standalone ? 'sim' : 'não'}</li>
        <li>VAPID no front: {cap.vapidConfigured ? 'configurado' : 'ausente (esperado no MVP)'}</li>
      </ul>
      {cap.reason && <p className="alert">{cap.reason}</p>}
      <button type="button" className="btn btn-primary" disabled={busy || !cap.supported} onClick={() => void onEnable()}>
        {busy ? 'Ativando…' : 'Tentar ativar notificações web'}
      </button>
      {message && <p className="alert" role="status">{message}</p>}
    </div>
  );
}
