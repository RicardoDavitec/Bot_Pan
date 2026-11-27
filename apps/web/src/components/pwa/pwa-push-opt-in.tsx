import { useMemo, useState } from 'react';
import { useAuth } from '../../auth/auth-context';
import { getWebPushCapability, tryWebPushOptIn } from '../../lib/pwa-web-push';
import { unlockPwaAlarm } from '../../lib/pwa-alarm';

export function PwaPushOptIn() {
  const { apiClient } = useAuth();
  const initial = useMemo(() => getWebPushCapability(), []);
  const [cap] = useState(initial);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function onEnable() {
    setBusy(true);
    setMessage(null);
    unlockPwaAlarm();
    const result = await tryWebPushOptIn(async (subscription) => {
      await apiClient.request('/web-push/subscriptions', {
        method: 'POST',
        body: JSON.stringify(subscription),
      });
    });
    setMessage(result.ok ? 'Notificações web gravadas neste aparelho.' : result.message);
    setBusy(false);
  }

  return (
    <div className="card elemento" data-maint-id="cpush1">
      <span className="maint-tag">cpush1</span>
      <h2>Notificações no navegador (opcional)</h2>
      <p className="muted">
        Best-effort. O SMS do backend continua sendo o canal de verdade. O aplicativo Android (APK)
        usa Expo/FCM e não é alterado por esta opção.
      </p>
      <ul className="muted pwa-push-meta">
        <li>Suporte: {cap.supported ? 'sim' : 'não'}</li>
        <li>Permissão: {cap.permission}</li>
        <li>Modo app (standalone): {cap.standalone ? 'sim' : 'não'}</li>
        <li>VAPID no front: {cap.vapidConfigured ? 'configurado' : 'ausente'}</li>
      </ul>
      {cap.reason && <p className="alert">{cap.reason}</p>}
      <button type="button" className="btn btn-primary" disabled={busy || !cap.supported} onClick={() => void onEnable()}>
        {busy ? 'Ativando…' : 'Tentar ativar notificações web'}
      </button>
      {message && <p className="alert" role="status">{message}</p>}
    </div>
  );
}
