import type { DisplayLiveEvent } from '../lib/group-live-events';

/** Trilha de usuario em alerta — tracejada, mais espessa, tons quentes. */
export function userAlertTrailStyle(event: Pick<DisplayLiveEvent, 'eventType'>) {
  if (event.eventType === 'HEALTH') {
    return {
      strokeColor: '#ea580c',
      strokeOpacity: 0.95,
      strokeWeight: 5,
      dashed: true,
      zIndex: 3,
    };
  }
  return {
    strokeColor: '#dc2626',
    strokeOpacity: 0.95,
    strokeWeight: 5,
    dashed: true,
    zIndex: 3,
  };
}

export function userAlertTrailLabel(event: Pick<DisplayLiveEvent, 'eventType'>) {
  return event.eventType === 'HEALTH' ? 'Trilha usuario (saude)' : 'Trilha usuario (panico)';
}
