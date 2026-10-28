import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

export class SaveWebPushSubscriptionDto {
  @IsString()
  @IsNotEmpty()
  @MaxLength(2000)
  endpoint!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  p256dh!: string;

  @IsString()
  @IsNotEmpty()
  @MaxLength(255)
  auth!: string;

  @IsOptional()
  @IsString()
  @MaxLength(400)
  userAgent?: string;
}
