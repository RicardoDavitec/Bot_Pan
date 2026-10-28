/**
 * Web Push best-effort (S4.P2).
 * - Nao altera tokens Expo/FCM do APK.
 * - Sem VITE_VAPID_PUBLIC_KEY no front, so reporta capacidade (SMS segue canal de verdade).
 */

export type WebPushCapability = {
  supported: boolean;
  permission: NotificationPermission | 'unsupported';
  standalone: boolean;
  vapidConfigured: boolean;
  reason?: string;
};

function vapidPublicKey(): string | null {
  try {
    const key = (import.meta as ImportMeta & { env?: Record<string, string> }).env
      ?.VITE_VAPID_PUBLIC_KEY;
    return key && key.length > 20 ? key : null;
  } catch {
    return null;
  }
}

function urlBase64ToUint8Array(base64String: string): Uint8Array {
  const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, '+').replace(/_/g, '/');
  const raw = atob(base64);
  const out = new Uint8Array(raw.length);
  for (let i = 0; i < raw.length; i += 1) out[i] = raw.charCodeAt(i);
  return out;
}

export function getWebPushCapability(): WebPushCapability {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') {
    return {
      supported: false,
      permission: 'unsupported',
      standalone: false,
      vapidConfigured: false,
      reason: 'Ambiente sem window',
    };
  }

  const standalone =
    window.matchMedia?.('(display-mode: standalone)')?.matches ||
    Boolean((navigator as Navigator & { standalone?: boolean }).standalone);

  if (!('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
    return {
      supported: false,
      permission: 'unsupported',
      standalone,
      vapidConfigured: Boolean(vapidPublicKey()),
      reason: 'Este navegador nao oferece Web Push. Alertas seguem por SMS quando configurado.',
    };
  }

  return {
    supported: true,
    permission: Notification.permission,
    standalone,
    vapidConfigured: Boolean(vapidPublicKey()),
    reason: !standalone
      ? 'No iPhone, adicione a Tela de Inicio antes de pedir notificacoes.'
      : undefined,
  };
}

export type WebPushOptInResult =
  | { ok: true; endpoint: string }
  | { ok: false; message: string };

/** Pede permissao e assina PushManager se VAPID estiver configurado. */
export async function tryWebPushOptIn(): Promise<WebPushOptInResult> {
  const cap = getWebPushCapability();
  if (!cap.supported) {
    return { ok: false, message: cap.reason ?? 'Web Push indisponivel.' };
  }

  const key = vapidPublicKey();
  if (!key) {
    return {
      ok: false,
      message:
        'Web Push ainda nao esta ligado no servidor (sem chave VAPID). O SMS continua sendo o canal confiavel; o APK usa Expo/FCM.',
    };
  }

  try {
    const permission = await Notification.requestPermission();
    if (permission !== 'granted') {
      return { ok: false, message: 'Permissao de notificacao negada. Voce ainda recebe SMS.' };
    }

    const reg = await navigator.serviceWorker.ready;
    const sub = await reg.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key) as BufferSource,
    });

    // Persistencia local apenas — backend VAPID fica para backlog pos-MVP.
    try {
      localStorage.setItem('pwa.webPushEndpoint', sub.endpoint);
    } catch {
      /* ignore */
    }

    return { ok: true, endpoint: sub.endpoint };
  } catch (e) {
    return {
      ok: false,
      message: e instanceof Error ? e.message : 'Falha ao ativar Web Push. SMS permanece ativo.',
    };
  }
}
