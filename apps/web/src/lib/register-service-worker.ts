/** Registra SW so em contexto seguro (HTTPS ou localhost). S1.P2. */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined') return;
  if (!('serviceWorker' in navigator)) return;
  if (!window.isSecureContext) {
    console.info('[pwa] service worker ignorado: contexto nao seguro');
    return;
  }

  window.addEventListener('load', () => {
    void navigator.serviceWorker.register('/sw.js').catch((err) => {
      console.warn('[pwa] falha ao registrar service worker', err);
    });
  });
}
