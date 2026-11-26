import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional, IsString, MaxLength, Min, Max } from 'class-validator';

export class UpdateConfigDto {
  /**
   * Aceito no body porque o GET devolve coverageLevel no mesmo objeto do painel.
   * O controller descarta este campo: troca de nível só via PUT /coverage/level (N1 + audit).
   */
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @IsIn([1, 2, 3, 4])
  coverageLevel?: 1 | 2 | 3 | 4;

  @IsOptional()
  @IsInt()
  @Min(1)
  deviceSigninTokenExpirationDays?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  refreshTokenExpirationDays?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  passwordExpirationMonths?: number;

  @IsOptional()
  @IsInt()
  @Min(6)
  passwordMinLength?: number;

  @IsOptional()
  @IsInt()
  @Min(10)
  panicEscalationSlaSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(10)
  healthEscalationSlaSeconds?: number;

  @IsOptional()
  @IsBoolean()
  panicPushReminderEnabled?: boolean;

  @IsOptional()
  @IsInt()
  @Min(10)
  panicPushReminderIntervalSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(20)
  panicPushReminderMaxCount?: number;

  @IsOptional()
  @IsBoolean()
  gpsTrackingEnabled?: boolean;

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(300)
  gpsSendIntervalSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(500)
  gpsMinDistanceMeters?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(500)
  gpsMaxAccuracyMeters?: number;

  @IsOptional()
  @IsInt()
  @Min(20)
  @Max(1000)
  gpsGeofenceRadiusMeters?: number;

  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(3600)
  gpsStopMinDurationSeconds?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(60)
  gpsStopMaxSpeedKmh?: number;

  @IsOptional()
  @IsInt()
  @Min(10)
  @Max(1000)
  gpsOfflineQueueMaxItems?: number;

  @IsOptional()
  @IsBoolean()
  gpsBackgroundTrackingEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  gpsSnapToRoadsEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  mapsPoiBusiness?: boolean;

  @IsOptional()
  @IsBoolean()
  mapsPoiGovernment?: boolean;

  @IsOptional()
  @IsBoolean()
  mapsPoiMedical?: boolean;

  @IsOptional()
  @IsBoolean()
  mapsPoiSchool?: boolean;

  @IsOptional()
  @IsBoolean()
  mapsPoiPark?: boolean;

  @IsOptional()
  @IsBoolean()
  mapsPoiTransit?: boolean;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  mapsTrailGapMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(2)
  @Max(500)
  mapsTrailMaxPoints?: number;

  @IsOptional()
  @IsBoolean()
  mapsTrailLimitRecentWindow?: boolean;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(10080)
  mapsTrailMaxMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(180)
  caregiverTransitGapMinutes?: number;

  @IsOptional()
  @IsBoolean()
  importSigsCadastroEnabled?: boolean;

  @IsOptional()
  @IsBoolean()
  autoApprovePanicSignup?: boolean;

  @IsOptional()
  @IsBoolean()
  autoApproveContactSignup?: boolean;

  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(1440)
  operatorCloseInactivityMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(180)
  panicAudioDurationS?: number;

  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(180)
  healthAudioDurationS?: number;

  @IsOptional()
  @IsIn(['device', 'twilio'])
  smsPrimaryChannel?: 'device' | 'twilio';

  @IsOptional()
  @IsBoolean()
  smsDeviceEnabled?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(300)
  smsDeviceBaseUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  smsDeviceUsername?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  smsDevicePassword?: string;

  @IsOptional()
  @IsBoolean()
  smsDevicePasswordSet?: boolean;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  smsDeviceCarrier?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  smsDeviceSenderPhone?: string;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(2)
  smsDeviceSimNumber?: number;

  @IsOptional()
  @IsBoolean()
  smsTwilioFallbackEnabled?: boolean;
}
