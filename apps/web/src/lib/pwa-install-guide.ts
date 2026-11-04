/** Passos de instalação da PWA (S4 + reparo S5). */
export const PWA_SAFARI_INSTALL_STEPS = [
  'Abra o VitaGuard no Safari (não use Chrome no iPhone para instalar o atalho).',
  'Toque no botão Compartilhar (quadrado com seta para cima).',
  'Role e toque em "Adicionar à Tela de Início".',
  'Confirme o nome VitaGuard e toque em Adicionar.',
  'Abra o ícone na tela inicial. Só assim o iPhone entrega notificação com o atalho fechado.',
] as const;

export const PWA_SAFARI_INSTALL_TITLE = 'Como instalar no iPhone ou iPad (Safari)';

export const PWA_ANDROID_PWA_INSTALL_STEPS = [
  'No Chrome, abra o menu (três pontos).',
  'Toque em "Instalar app" ou "Adicionar à tela inicial".',
  'Confirme. O atalho abre o VitaGuard em modo app.',
  'O alarme com o aplicativo fechado continua só no APK Android. A PWA avisa por notificação.',
] as const;

export const PWA_DESKTOP_INSTALL_STEPS = [
  'Use Chrome ou Edge neste computador ou tablet.',
  'Se aparecer o botão Instalar abaixo, use-o.',
  'Se não aparecer: menu do navegador (três pontos) → "Instalar VitaGuard" ou o ícone de instalar na barra de endereço.',
  'Abra o atalho instalado para receber o aviso mesmo com a janela fechada.',
] as const;

export const PWA_IOS_ALARM_NOTE =
  'No iPhone, com a PWA instalada e a permissão aceita, o aviso chega mesmo com o atalho em segundo plano. ' +
  'O som contínuo de sirene, com o aplicativo fechado, existe somente no APK Android. ' +
  'Com a PWA aberta na tela, o alarme toca aqui.';

export type PwaInstallSurface = 'ios' | 'android' | 'desktop';

export function detectPwaInstallSurface(userAgent?: string, maxTouchPoints?: number): PwaInstallSurface {
  const ua = userAgent ?? (typeof navigator !== 'undefined' ? navigator.userAgent : '');
  const touch = maxTouchPoints ?? (typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0);
  if (/iPhone|iPad|iPod/i.test(ua) || (/Macintosh/i.test(ua) && touch > 1)) return 'ios';
  if (/Android/i.test(ua)) return 'android';
  return 'desktop';
}

export function isStandaloneDisplay(): boolean {
  if (typeof window === 'undefined') return false;
  const mq = window.matchMedia?.('(display-mode: standalone)')?.matches;
  const iosStandalone = Boolean(
    (navigator as Navigator & { standalone?: boolean }).standalone,
  );
  return Boolean(mq || iosStandalone);
}
