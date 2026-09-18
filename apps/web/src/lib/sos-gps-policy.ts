/** RN-INT-12 — GPS no SOS do web: obrigatório só em estação móvel. */

export type SosStationKind = 'FIXED' | 'MOBILE' | null;

export function detectMobileViewport(input?: { coarsePointer?: boolean; userAgent?: string }): boolean {
  const coarse = input?.coarsePointer ?? false;
  const ua = input?.userAgent ?? '';
  return coarse || /Android|iPhone|iPad|iPod|Mobile/i.test(ua);
}

export function sosRequiresGps(kind: SosStationKind, viewportMobile: boolean): boolean {
  if (kind === 'MOBILE') return true;
  if (kind === 'FIXED') return false;
  return viewportMobile;
}

export function readBrowserViewport(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)')?.matches === true;
  return detectMobileViewport({ coarsePointer: coarse, userAgent: navigator.userAgent ?? '' });
}
