/** Destino default de instalação no portal (Linha 9 · S0.P3). */
export type InstallTarget = 'apk' | 'pwa';

export const INSTALL_TARGET_OVERRIDE_KEY = 'installTargetOverride';

/** Copy de ciência (GAP_PWA_CLIENTE_WEB / anexo PWA). Texto de UI: PT-BR com acentuação. */
export const PWA_CIENCIA_LIMITACOES =
  'No iPhone e em outros aparelhos sem o aplicativo Android, você usa a versão web (PWA). ' +
  'Ela permite pedir socorro e responder alertas com o navegador aberto ou com o atalho na tela inicial. ' +
  'Recursos de proteção avançada (alarme com o app fechado, configurações do fabricante) existem ' +
  'somente no aplicativo Android (APK).';

export type DetectInstallTargetInput = {
  userAgent?: string;
  /** Client Hint `sec-ch-ua-platform` quando disponivel (ex.: `"Android"`). */
  uaPlatform?: string;
  /** maxTouchPoints — ajuda iPad em modo desktop. */
  maxTouchPoints?: number;
  /** Override manual (`apk` | `pwa`); vazio/invalido ignora. */
  override?: string | null;
};

/**
 * Heuristica congelada S0.P3:
 * - override manual vence;
 * - Android (UA ou platform hint) → apk;
 * - iPhone / iPod → pwa;
 * - iPad (incl. Macintosh + touch) → pwa;
 * - demais → pwa.
 */
export function detectInstallTarget(input: DetectInstallTargetInput = {}): InstallTarget {
  const override = normalizeOverride(input.override);
  if (override) return override;

  const ua = input.userAgent ?? '';
  const platform = (input.uaPlatform ?? '').replace(/"/g, '');
  const touch = input.maxTouchPoints ?? 0;

  if (/Android/i.test(platform) || /Android/i.test(ua)) {
    return 'apk';
  }

  if (/iPhone|iPod/i.test(ua)) {
    return 'pwa';
  }

  // iPadOS 13+ pode reportar Macintosh; touch > 1 indica iPad.
  if (/iPad/i.test(ua) || (/Macintosh/i.test(ua) && touch > 1)) {
    return 'pwa';
  }

  if (/iPad|iPhone|iPod/i.test(platform)) {
    return 'pwa';
  }

  return 'pwa';
}

function normalizeOverride(value: string | null | undefined): InstallTarget | null {
  if (value === 'apk' || value === 'pwa') return value;
  return null;
}

/** Le override de storage (browser); fora do browser retorna null. */
export function readInstallTargetOverride(
  storage?: Pick<Storage, 'getItem'> | null,
): InstallTarget | null {
  if (!storage) return null;
  try {
    return normalizeOverride(storage.getItem(INSTALL_TARGET_OVERRIDE_KEY));
  } catch {
    return null;
  }
}

export function writeInstallTargetOverride(
  target: InstallTarget | null,
  storage?: Pick<Storage, 'setItem' | 'removeItem'> | null,
): void {
  if (!storage) return;
  try {
    if (!target) {
      storage.removeItem(INSTALL_TARGET_OVERRIDE_KEY);
      return;
    }
    storage.setItem(INSTALL_TARGET_OVERRIDE_KEY, target);
  } catch {
    /* ignore quota / private mode */
  }
}

/** Deteccao no browser com override de localStorage (S3). */
export function resolveBrowserInstallTarget(
  storage?: Pick<Storage, 'getItem'> | null,
): InstallTarget {
  const nav = typeof navigator !== 'undefined' ? navigator : undefined;
  return detectInstallTarget({
    userAgent: nav?.userAgent,
    uaPlatform: (nav as Navigator & { userAgentData?: { platform?: string } })?.userAgentData
      ?.platform,
    maxTouchPoints: nav?.maxTouchPoints ?? 0,
    override: readInstallTargetOverride(storage ?? null),
  });
}
