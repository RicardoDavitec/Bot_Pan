import { IsNotEmpty, IsString } from 'class-validator';

/**
 * Payload para auto-login por dispositivo (sem senha).
 * O `signinToken` é o token bruto devolvido por POST /auth/device-signin-token,
 * armazenado no SecureStore do app — nunca em texto plano no banco.
 */
export class DeviceSigninDto {
  @IsString()
  @IsNotEmpty()
  signinToken!: string;
}
