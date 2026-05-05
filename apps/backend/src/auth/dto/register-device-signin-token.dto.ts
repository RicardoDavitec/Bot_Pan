import { IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';

/**
 * Payload para registrar/rotacionar o token de auto-login de um dispositivo.
 * Requer JWT do usuário autenticado.
 * O `deviceIdentifier` é o fingerprint gerado pelo app (hardware + UUID local).
 */
export class RegisterDeviceSigninTokenDto {
  @IsString()
  @IsNotEmpty()
  deviceIdentifier!: string;

  @IsString()
  @IsNotEmpty()
  @IsIn(['android', 'ios', 'web'])
  platform!: string;

  @IsOptional()
  @IsString()
  appVersion?: string;

  @IsOptional()
  @IsString()
  deviceName?: string;
}
