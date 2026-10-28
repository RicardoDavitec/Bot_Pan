/** Passos Safari — Adicionar a Tela de Inicio (S4.P1). */
export const PWA_SAFARI_INSTALL_STEPS = [
  'Abra o VitaGuard no Safari (nao use Chrome no iPhone para instalar o atalho).',
  'Toque no botao Compartilhar (quadrado com seta para cima).',
  'Role e toque em "Adicionar a Tela de Inicio".',
  'Confirme o nome VitaGuard e toque em Adicionar.',
  'Abra o icone na tela inicial para usar em modo app (recomendado para alertas).',
] as const;

export const PWA_SAFARI_INSTALL_TITLE = 'Como instalar no iPhone (Safari)';

export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = Boolean(
    (navigator as Navigator & { standalone?: boolean }).standalone,
  );
  return Boolean(mq || iosStandalone);
}
