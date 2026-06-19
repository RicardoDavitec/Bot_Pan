import { IsBoolean, IsInt, IsOptional, Min, Max } from 'class-validator';

export class UpdateConfigDto {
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
}
