/** Espelho da regra web RN-INT-12 (testavel no backend). */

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
