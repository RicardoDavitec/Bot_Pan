/**
 * Handler chamado quando a API retorna 401 (não autorizado).
 * O root layout registra o redirect para /login para manter a navegação centralizada.
 */
let handler: (() => void) | null = null;

export function setUnauthorizedHandler(fn: () => void) {
  handler = fn;
}

export function runUnauthorizedHandler() {
  if (handler) handler();
}

/** 403 `PASSWORD_CHANGE_REQUIRED`: senha forçada pelo operador ou vencida. */
export function runPasswordChangeRequired() {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { router } = require('expo-router') as typeof import('expo-router');
  router.replace('/change-password');
}
