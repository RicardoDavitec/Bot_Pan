import { Transform, Type } from 'class-transformer';
import {
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

const AUDIENCE_ROLES = ['TITULAR', 'CONTATO', 'CUIDADOR', 'OPERADOR'] as const;
type AudienceRole = (typeof AUDIENCE_ROLES)[number];

function toRoleList(value: unknown): unknown {
  if (typeof value !== 'string') return value;
  return value
    .split(',')
    .map((item) => item.trim())
    .filter(Boolean);
}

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

  /** Multipart envia lista separada por vírgula; vazio = todos os perfis. */
  @IsOptional()
  @Transform(({ value }) => toRoleList(value))
  @IsArray()
  @ArrayUnique()
  @IsIn(AUDIENCE_ROLES, { each: true })
  audienceRoles?: AudienceRole[];

  @IsOptional()
  @Transform(({ value }) => (typeof value === 'string' ? value === 'true' : value))
  @IsBoolean()
  audienceContacts?: boolean;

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
  @IsArray()
  @ArrayUnique()
  @IsIn(AUDIENCE_ROLES, { each: true })
  audienceRoles?: AudienceRole[];

  @IsOptional()
  @IsBoolean()
  audienceContacts?: boolean;

  @IsOptional()
  @IsBoolean()
  published?: boolean;

  @IsOptional()
  @IsIn(['PENDING', 'UPLOADED', 'PUBLISHED'])
  storeUploadStatus?: 'PENDING' | 'UPLOADED' | 'PUBLISHED';
}

export * from './latest-app-release-query.dto';

export class CiUploadDto extends CreateAppReleaseDto {}
