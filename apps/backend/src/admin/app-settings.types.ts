/** Nível de abrangência da instalação (ADR-003 / ARQ-003). 1–4. */
export type CoverageLevel = 1 | 2 | 3 | 4;

export type AppSettings = {
  /** Teto da instalação: 1 Simplório … 4 + SAMU. Default 4 = comportamento atual completo. */
  coverageLevel?: CoverageLevel;
  deviceSigninTokenExpirationDays?: number;
  refreshTokenExpirationDays?: number;
  passwordExpirationMonths?: number;
  passwordMinLength?: number;
  panicEscalationSlaSeconds?: number;
  healthEscalationSlaSeconds?: number;
  /** Plano H — reenvio push hibrido enquanto evento OPEN e contato sem leitura. */
  panicPushReminderEnabled?: boolean;
  panicPushReminderIntervalSeconds?: number;
  panicPushReminderMaxCount?: number;
  /** Fase 8.2 — rastreio GPS estacoes moveis. */
  gpsTrackingEnabled?: boolean;
  gpsSendIntervalSeconds?: number;
  gpsMinDistanceMeters?: number;
  gpsMaxAccuracyMeters?: number;
  gpsGeofenceRadiusMeters?: number;
  gpsStopMinDurationSeconds?: number;
  gpsStopMaxSpeedKmh?: number;
  gpsOfflineQueueMaxItems?: number;
  gpsBackgroundTrackingEnabled?: boolean;
  /** Google Roads API — legado OFF. Snap operacional = OSRM. */
  gpsSnapToRoadsEnabled?: boolean;
  /** POI Maps JS (gratis). Sem Places API. */
  mapsPoiBusiness?: boolean;
  mapsPoiGovernment?: boolean;
  mapsPoiMedical?: boolean;
  mapsPoiSchool?: boolean;
  mapsPoiPark?: boolean;
  mapsPoiTransit?: boolean;
  /** Overlay do mapa — split por gap e janela recente (sem OSRM no GET). */
  mapsTrailGapMinutes?: number;
  mapsTrailMaxPoints?: number;
  mapsTrailLimitRecentWindow?: boolean;
  mapsTrailMaxMinutes?: number;
  /** Minutos obrigatórios entre blocos de titulares diferentes na escala do cuidador. */
  caregiverTransitGapMinutes?: number;
  /** Importa cadastro SIGS no cadastro e no primeiro acesso. */
  importSigsCadastroEnabled?: boolean;
  /** Cadastro público com perfil Usuário pânico entra ativo, sem fila de aprovação. */
  autoApprovePanicSignup?: boolean;
  /** Cadastro público com perfil Contato entra ativo, sem fila de aprovação. */
  autoApproveContactSignup?: boolean;
  /** S4.P9: minutos sem atividade interativa que liberam o encerramento pelo operador. */
  operatorCloseInactivityMinutes?: number;
  /** F1.S1.P18 — segundos de áudio. Padrão 30 (pânico) e 45 (saúde). */
  panicAudioDurationS?: number;
  healthAudioDurationS?: number;
  /** Canal de SMS: chip no celular (device) ou Twilio. */
  smsPrimaryChannel?: 'device' | 'twilio';
  /** Liga o envio pelo aplicativo servidor no celular. */
  smsDeviceEnabled?: boolean;
  /** URL base do servidor local no celular, sem o caminho /message. */
  smsDeviceBaseUrl?: string;
  smsDeviceUsername?: string;
  smsDevicePassword?: string;
  /** Rótulo operacional do chip. O envio usa o SIM físico. */
  smsDeviceCarrier?: string;
  /** Número do chip, só para o painel reconhecer a linha. */
  smsDeviceSenderPhone?: string;
  /** 1 = primeiro chip do aparelho. */
  smsDeviceSimNumber?: number;
  /** Se o celular falhar, tenta a Twilio quando ela estiver ligada no servidor. */
  smsTwilioFallbackEnabled?: boolean;
};

export type GpsTrackingConfig = Required<
  Pick<
    AppSettings,
    | 'gpsTrackingEnabled'
    | 'gpsSendIntervalSeconds'
    | 'gpsMinDistanceMeters'
    | 'gpsMaxAccuracyMeters'
    | 'gpsGeofenceRadiusMeters'
    | 'gpsStopMinDurationSeconds'
    | 'gpsStopMaxSpeedKmh'
    | 'gpsOfflineQueueMaxItems'
    | 'gpsBackgroundTrackingEnabled'
    | 'gpsSnapToRoadsEnabled'
  >
>;

export function normalizeCoverageLevel(value: unknown): CoverageLevel {
  const n = Number(value);
  if (n === 1 || n === 2 || n === 3 || n === 4) return n;
  return 4;
}

export const DEFAULT_APP_SETTINGS: Required<
  Pick<
    AppSettings,
    | 'coverageLevel'
    | 'deviceSigninTokenExpirationDays'
    | 'refreshTokenExpirationDays'
    | 'passwordExpirationMonths'
    | 'passwordMinLength'
    | 'panicEscalationSlaSeconds'
    | 'healthEscalationSlaSeconds'
    | 'panicPushReminderEnabled'
    | 'panicPushReminderIntervalSeconds'
    | 'panicPushReminderMaxCount'
    | 'gpsTrackingEnabled'
    | 'gpsSendIntervalSeconds'
    | 'gpsMinDistanceMeters'
    | 'gpsMaxAccuracyMeters'
    | 'gpsGeofenceRadiusMeters'
    | 'gpsStopMinDurationSeconds'
    | 'gpsStopMaxSpeedKmh'
    | 'gpsOfflineQueueMaxItems'
    | 'gpsBackgroundTrackingEnabled'
    | 'gpsSnapToRoadsEnabled'
    | 'mapsPoiBusiness'
    | 'mapsPoiGovernment'
    | 'mapsPoiMedical'
    | 'mapsPoiSchool'
    | 'mapsPoiPark'
    | 'mapsPoiTransit'
    | 'mapsTrailGapMinutes'
    | 'mapsTrailMaxPoints'
    | 'mapsTrailLimitRecentWindow'
    | 'mapsTrailMaxMinutes'
    | 'caregiverTransitGapMinutes'
    | 'importSigsCadastroEnabled'
    | 'autoApprovePanicSignup'
    | 'autoApproveContactSignup'
    | 'operatorCloseInactivityMinutes'
    | 'panicAudioDurationS'
    | 'healthAudioDurationS'
    | 'smsPrimaryChannel'
    | 'smsDeviceEnabled'
    | 'smsDeviceBaseUrl'
    | 'smsDeviceUsername'
    | 'smsDevicePassword'
    | 'smsDeviceCarrier'
    | 'smsDeviceSenderPhone'
    | 'smsDeviceSimNumber'
    | 'smsTwilioFallbackEnabled'
  >
> = {
  coverageLevel: 4,
  deviceSigninTokenExpirationDays: 270,
  refreshTokenExpirationDays: 7,
  passwordExpirationMonths: 9,
  passwordMinLength: 8,
  panicEscalationSlaSeconds: 90,
  healthEscalationSlaSeconds: 180,
  panicPushReminderEnabled: true,
  panicPushReminderIntervalSeconds: 30,
  panicPushReminderMaxCount: 6,
  gpsTrackingEnabled: true,
  gpsSendIntervalSeconds: 30,
  gpsMinDistanceMeters: 15,
  gpsMaxAccuracyMeters: 80,
  gpsGeofenceRadiusMeters: 120,
  gpsStopMinDurationSeconds: 120,
  gpsStopMaxSpeedKmh: 8,
  gpsOfflineQueueMaxItems: 200,
  gpsBackgroundTrackingEnabled: true,
  gpsSnapToRoadsEnabled: false,
  mapsPoiBusiness: true,
  mapsPoiGovernment: true,
  mapsPoiMedical: true,
  mapsPoiSchool: true,
  mapsPoiPark: true,
  mapsPoiTransit: true,
  mapsTrailGapMinutes: 10,
  mapsTrailMaxPoints: 200,
  mapsTrailLimitRecentWindow: true,
  mapsTrailMaxMinutes: 120,
  caregiverTransitGapMinutes: 10,
  importSigsCadastroEnabled: false,
  autoApprovePanicSignup: true,
  autoApproveContactSignup: false,
  operatorCloseInactivityMinutes: 120,
  panicAudioDurationS: 30,
  healthAudioDurationS: 45,
  smsPrimaryChannel: 'device',
  smsDeviceEnabled: true,
  smsDeviceBaseUrl: '',
  smsDeviceUsername: '',
  smsDevicePassword: '',
  smsDeviceCarrier: 'Algar Telecom',
  smsDeviceSenderPhone: '',
  smsDeviceSimNumber: 1,
  smsTwilioFallbackEnabled: false,
};

export function normalizeSmsSettings(settings: AppSettings): void {
  settings.smsPrimaryChannel = settings.smsPrimaryChannel === 'twilio' ? 'twilio' : 'device';
  settings.smsDeviceEnabled = settings.smsDeviceEnabled !== false;
  settings.smsTwilioFallbackEnabled = settings.smsTwilioFallbackEnabled === true;
  settings.smsDeviceSimNumber = Number(settings.smsDeviceSimNumber) === 2 ? 2 : 1;
  settings.smsDeviceBaseUrl = String(settings.smsDeviceBaseUrl ?? '').trim().slice(0, 300);
  settings.smsDeviceUsername = String(settings.smsDeviceUsername ?? '').trim().slice(0, 80);
  settings.smsDevicePassword = String(settings.smsDevicePassword ?? '').slice(0, 200);
  const carrier = String(settings.smsDeviceCarrier ?? '').trim().slice(0, 80);
  settings.smsDeviceCarrier = carrier || 'Algar Telecom';
  settings.smsDeviceSenderPhone = String(settings.smsDeviceSenderPhone ?? '').replace(/[^\d+]/g, '').slice(0, 20);
}

export function mergeAppSettings(partial?: AppSettings | null): AppSettings {
  const merged = { ...DEFAULT_APP_SETTINGS, ...(partial ?? {}) };
  merged.panicAudioDurationS = clampStoredAudioSeconds(merged.panicAudioDurationS, 30);
  merged.healthAudioDurationS = clampStoredAudioSeconds(merged.healthAudioDurationS, 45);
  return merged;
}

/** 5 s a 180 s: cabe no limite de 15 MB do upload mesmo em áudio contínuo. */
function clampStoredAudioSeconds(value: unknown, fallback: number): number {
  const n = Math.floor(Number(value));
  const base = Number.isFinite(n) ? n : fallback;
  return Math.min(180, Math.max(5, base));
}

export function normalizePushReminderIntervalSeconds(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.panicPushReminderIntervalSeconds;
  return Math.max(10, Math.floor(candidate));
}

export function normalizePushReminderMaxCount(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.panicPushReminderMaxCount;
  return Math.min(20, Math.max(1, Math.floor(candidate)));
}

export function extractGpsTrackingConfig(settings: AppSettings): GpsTrackingConfig {
  const merged = mergeAppSettings(settings);
  return {
    gpsTrackingEnabled: merged.gpsTrackingEnabled ?? DEFAULT_APP_SETTINGS.gpsTrackingEnabled,
    gpsSendIntervalSeconds: normalizeGpsSendIntervalSeconds(merged.gpsSendIntervalSeconds),
    gpsMinDistanceMeters: normalizeGpsMinDistanceMeters(merged.gpsMinDistanceMeters),
    gpsMaxAccuracyMeters: normalizeGpsMaxAccuracyMeters(merged.gpsMaxAccuracyMeters),
    gpsGeofenceRadiusMeters: normalizeGpsGeofenceRadiusMeters(merged.gpsGeofenceRadiusMeters),
    gpsStopMinDurationSeconds: normalizeGpsStopMinDurationSeconds(merged.gpsStopMinDurationSeconds),
    gpsStopMaxSpeedKmh: normalizeGpsStopMaxSpeedKmh(merged.gpsStopMaxSpeedKmh),
    gpsOfflineQueueMaxItems: normalizeGpsOfflineQueueMaxItems(merged.gpsOfflineQueueMaxItems),
    gpsBackgroundTrackingEnabled:
      merged.gpsBackgroundTrackingEnabled ?? DEFAULT_APP_SETTINGS.gpsBackgroundTrackingEnabled,
    gpsSnapToRoadsEnabled:
      process.env.GOOGLE_ROADS_API_ENABLED === 'true'
        ? (merged.gpsSnapToRoadsEnabled ?? DEFAULT_APP_SETTINGS.gpsSnapToRoadsEnabled)
        : false,
  };
}

export function normalizeGpsSendIntervalSeconds(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsSendIntervalSeconds;
  return Math.min(300, Math.max(10, Math.floor(candidate)));
}

export function normalizeGpsMinDistanceMeters(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsMinDistanceMeters;
  return Math.min(500, Math.max(0, Math.floor(candidate)));
}

export function normalizeGpsMaxAccuracyMeters(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsMaxAccuracyMeters;
  return Math.min(500, Math.max(5, Math.floor(candidate)));
}

export function normalizeGpsGeofenceRadiusMeters(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsGeofenceRadiusMeters;
  return Math.min(1000, Math.max(20, Math.floor(candidate)));
}

export function normalizeGpsStopMinDurationSeconds(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsStopMinDurationSeconds;
  return Math.min(3600, Math.max(30, Math.floor(candidate)));
}

export function normalizeGpsStopMaxSpeedKmh(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsStopMaxSpeedKmh;
  return Math.min(60, Math.max(1, Math.floor(candidate)));
}

export function normalizeGpsOfflineQueueMaxItems(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.gpsOfflineQueueMaxItems;
  return Math.min(1000, Math.max(10, Math.floor(candidate)));
}

export type MapsTrailDisplayConfig = {
  mapsTrailGapMinutes: number;
  mapsTrailMaxPoints: number;
  mapsTrailLimitRecentWindow: boolean;
  mapsTrailMaxMinutes: number;
};

export function extractMapsTrailDisplayConfig(settings: AppSettings): MapsTrailDisplayConfig {
  const merged = mergeAppSettings(settings);
  return {
    mapsTrailGapMinutes: normalizeMapsTrailGapMinutes(merged.mapsTrailGapMinutes),
    mapsTrailMaxPoints: normalizeMapsTrailMaxPoints(merged.mapsTrailMaxPoints),
    mapsTrailLimitRecentWindow:
      merged.mapsTrailLimitRecentWindow ?? DEFAULT_APP_SETTINGS.mapsTrailLimitRecentWindow,
    mapsTrailMaxMinutes: normalizeMapsTrailMaxMinutes(merged.mapsTrailMaxMinutes),
  };
}

export function normalizeMapsTrailGapMinutes(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.mapsTrailGapMinutes;
  return Math.min(1440, Math.max(1, Math.floor(candidate)));
}

export function normalizeMapsTrailMaxPoints(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.mapsTrailMaxPoints;
  return Math.min(500, Math.max(2, Math.floor(candidate)));
}

export function normalizeMapsTrailMaxMinutes(value: number | undefined): number {
  const candidate = Number(value);
  if (!Number.isFinite(candidate)) return DEFAULT_APP_SETTINGS.mapsTrailMaxMinutes;
  return Math.min(10080, Math.max(5, Math.floor(candidate)));
}
