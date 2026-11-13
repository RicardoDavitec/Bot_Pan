import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class SmsProbeDto {
  @IsOptional()
  @IsString()
  @MaxLength(300)
  baseUrl?: string;

  @IsOptional()
  @IsString()
  @MaxLength(80)
  username?: string;

  @IsOptional()
  @IsString()
  @MaxLength(200)
  password?: string;
}

export class SmsTestDto {
  @IsString()
  @MinLength(8)
  @MaxLength(20)
  to!: string;
}
