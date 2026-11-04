/** RN-044: aviso claro de camuflagem para quem responde (nunca para o titular). */

export function isCamouflageTriggerMode(mode?: string | null): boolean {
  return mode === 'CAMOUFLAGE';
}

/** Sufixo curto para SMS / corpo de push ao contato. */
export function camouflageResponderSuffix(mode?: string | null): string {
  return isCamouflageTriggerMode(mode) ? ' Titular em modo camuflado.' : '';
}

/** Rótulo curto para UI (contato, cuidador, operador). */
export function camouflageResponderLabel(mode?: string | null): string | null {
  return isCamouflageTriggerMode(mode) ? 'Modo camuflado' : null;
}
