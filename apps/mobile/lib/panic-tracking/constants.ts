export const PANIC_SUB_EVENT_TASK = 'PANIC-SUB-EVENT-GPS-TASK';

export const PANIC_TRACKING_STATE_KEY = '@panic_sub_event_tracking_state';

export const PANIC_ACTIVE_KEY = '@panico_switch_active';
export const PANIC_ACTIVE_EVENT_ID_KEY = '@panico_switch_active_event_id';
export const SUB_EVENT_QUEUE_KEY = '@panico_sub_event_queue';

/** Intervalo minimo entre sub-eventos (ms). */
export const SUB_EVENT_MIN_INTERVAL_MS = 30_000;

/** Distancia minima para novo sub-evento (m). */
export const SUB_EVENT_MIN_DISTANCE_M = 15;

/** Acuracia maxima aceita (m). */
export const SUB_EVENT_MAX_ACCURACY_M = 100;

/** Intervalo da task de localizacao (ms). */
export const SUB_EVENT_LOCATION_INTERVAL_MS = 30_000;

export const PANIC_TRACKING_RESTART_HINT =
  'Rastreio do alerta interrompido. Abra o VitaGuard em primeiro plano para retomar.';
