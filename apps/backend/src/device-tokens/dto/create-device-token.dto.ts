import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateDeviceTokenDto {
  @IsString({ message: 'platform deve ser uma string' })
  @IsIn(['android', 'ios', 'web'], {
    message: 'platform deve ser android, ios ou web',
  })
  platform!: string;

  @IsString({ message: 'token deve ser uma string' })
  @IsNotEmpty({ message: 'token é obrigatório' })
  token!: string;

  @IsOptional()
  @IsString({ message: 'deviceIdentifier deve ser uma string' })
  deviceIdentifier?: string;

  @IsOptional()
  @IsString({ message: 'appVersion deve ser uma string' })
  appVersion?: string;

  @IsOptional()
  @IsString({ message: 'deviceName deve ser uma string' })
  deviceName?: string;
}