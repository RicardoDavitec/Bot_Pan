declare global {
  interface Window {
    gm_authFailure?: () => void;
    __BOT_PAN_GM_AUTH_FAILURE__?: boolean;
  }
}

export const GM_AUTH_FAILURE_EVENT = 'bot-pan-gm-auth-failure';

/** Deve rodar antes do script do Google Maps carregar (main.tsx). */
export function registerGoogleMapsAuthFailure() {
  if (typeof window === 'undefined') return;

  window.__BOT_PAN_GM_AUTH_FAILURE__ = false;
  const previous = window.gm_authFailure;
  window.gm_authFailure = () => {
    window.__BOT_PAN_GM_AUTH_FAILURE__ = true;
    window.dispatchEvent(new Event(GM_AUTH_FAILURE_EVENT));
    previous?.();
  };
}

export function hasGoogleMapsAuthFailure() {
  return typeof window !== 'undefined' && Boolean(window.__BOT_PAN_GM_AUTH_FAILURE__);
}
