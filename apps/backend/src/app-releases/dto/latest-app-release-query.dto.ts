import { IsIn, IsOptional, IsString } from 'class-validator';

export class LatestAppReleaseQueryDto {
  @IsOptional()
  @IsIn(['ANDROID', 'IOS'])
  platform?: 'ANDROID' | 'IOS';

  @IsOptional()
  @IsString()
  variant?: string;
}
