import { Type } from 'class-transformer';
import {
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateAppReleaseDto {
  @IsString()
  variant!: string;

  @IsString()
  version!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  buildNumber!: number;

  @IsIn(['DISTRIBUTABLE', 'STORE_ARCHIVE'])
  artifactKind!: 'DISTRIBUTABLE' | 'STORE_ARCHIVE';

  @IsOptional()
  @IsIn(['ANDROID', 'IOS'])
  platform?: 'ANDROID' | 'IOS';

  @IsOptional()
  @IsIn(['APK', 'AAB', 'IPA'])
  format?: 'APK' | 'AAB' | 'IPA';

  @IsOptional()
  @IsIn(['GOOGLE_PLAY', 'APP_STORE'])
  storeTarget?: 'GOOGLE_PLAY' | 'APP_STORE';

  @IsOptional()
  @IsString()
  releaseNotes?: string;

  @IsOptional()
  @IsIn(['ALL', 'USER', 'CONTACT'])
  targetAudience?: 'ALL' | 'USER' | 'CONTACT';

  @IsOptional()
  published?: boolean | string;

  @IsOptional()
  @IsIn(['PENDING', 'UPLOADED', 'PUBLISHED'])
  storeUploadStatus?: 'PENDING' | 'UPLOADED' | 'PUBLISHED';
}

export class UpdateAppReleaseDto {
  @IsOptional()
  @IsString()
  releaseNotes?: string;

  @IsOptional()
  @IsIn(['ALL', 'USER', 'CONTACT'])
  targetAudience?: 'ALL' | 'USER' | 'CONTACT';

  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @IsOptional()
  @IsIn(['PENDING', 'UPLOADED', 'PUBLISHED'])
  storeUploadStatus?: 'PENDING' | 'UPLOADED' | 'PUBLISHED';
}

export * from './latest-app-release-query.dto';

export class CiUploadDto extends CreateAppReleaseDto {}
