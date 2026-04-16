import { Expose, Type } from 'class-transformer';
import { AuthUserResponseDto } from './auth-user.response.dto';

/** Resposta de /auth/login e /auth/register — alinhada ao cliente mobile (snake_case nos tokens). */
export class AuthSessionResponseDto {
  @Expose({ name: 'access_token', toPlainOnly: true })
  accessToken!: string;

  @Expose({ name: 'refresh_token', toPlainOnly: true })
  refreshToken!: string;

  @Expose({ name: 'expires_in', toPlainOnly: true })
  expiresIn!: number;

  @Expose()
  @Type(() => AuthUserResponseDto)
  user!: AuthUserResponseDto;
}
