import { Expose } from 'class-transformer';

/** Resposta de /auth/refresh — chaves em snake_case para o app Android. */
export class AuthTokensResponseDto {
  @Expose({ name: 'access_token', toPlainOnly: true })
  accessToken!: string;

  @Expose({ name: 'refresh_token', toPlainOnly: true })
  refreshToken!: string;

  @Expose({ name: 'expires_in', toPlainOnly: true })
  expiresIn!: number;
}
