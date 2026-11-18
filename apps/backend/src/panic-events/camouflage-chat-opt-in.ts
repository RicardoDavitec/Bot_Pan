/** RN-045 / RN-003 — versão do texto de ciência do titular em camuflagem. */
export const CAMOUFLAGE_CHAT_OPT_IN_VERSION = 'RN-045-v1';

export const CAMOUFLAGE_CHAT_OPT_IN_COPY =
  'Em modo camuflado, participar do chat pode expor que você está em emergência. Só continue se compreende esse risco.';

export const AUDIT_CAMOUFLAGE_CHAT_OPT_IN = 'camouflage_chat_opt_in';

export function titularMayChatInCamouflage(event: {
  triggerMode?: string | null;
  userId: string;
  titularCamouflageChatOptInAt?: Date | null;
}): boolean {
  if (event.triggerMode !== 'CAMOUFLAGE') return true;
  return Boolean(event.titularCamouflageChatOptInAt);
}

export function isTitularBlockedFromCamouflageChat(
  event: {
    triggerMode?: string | null;
    userId: string;
    titularCamouflageChatOptInAt?: Date | null;
  },
  actorUserId: string,
): boolean {
  if (event.triggerMode !== 'CAMOUFLAGE') return false;
  if (actorUserId !== event.userId) return false;
  return !event.titularCamouflageChatOptInAt;
}
