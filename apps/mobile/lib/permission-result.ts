/** Resultado de permissão do Expo, sem dependência de React Native (testável em Node). */
export type PermissionResultLike = {
  status?: string | null;
  granted?: boolean | null;
  canAskAgain?: boolean | null;
};

export function isPermissionGranted(result: PermissionResultLike | null | undefined): boolean {
  return result?.granted === true || result?.status === 'granted';
}

export function canAskPermissionAgain(result: PermissionResultLike | null | undefined): boolean {
  return result?.canAskAgain !== false;
}
