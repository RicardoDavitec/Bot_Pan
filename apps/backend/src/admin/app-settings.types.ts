export type AppSettings = {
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
};

export const DEFAULT_APP_SETTINGS: Required<
  Pick<
    AppSettings,
    | 'deviceSigninTokenExpirationDays'
    | 'refreshTokenExpirationDays'
    | 'passwordExpirationMonths'
    | 'passwordMinLength'
    | 'panicEscalationSlaSeconds'
    | 'healthEscalationSlaSeconds'
    | 'panicPushReminderEnabled'
    | 'panicPushReminderIntervalSeconds'
    | 'panicPushReminderMaxCount'
  >
> = {
  deviceSigninTokenExpirationDays: 270,
  refreshTokenExpirationDays: 7,
  passwordExpirationMonths: 9,
  passwordMinLength: 8,
  panicEscalationSlaSeconds: 90,
  healthEscalationSlaSeconds: 180,
  panicPushReminderEnabled: true,
  panicPushReminderIntervalSeconds: 30,
  panicPushReminderMaxCount: 6,
};

export function mergeAppSettings(partial?: AppSettings | null): AppSettings {
  return { ...DEFAULT_APP_SETTINGS, ...(partial ?? {}) };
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
