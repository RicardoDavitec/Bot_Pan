import { IsOptional, IsInt, Min } from 'class-validator';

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
}
