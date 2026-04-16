import { IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO para validação de refresh token.
 * O app Android envia `refresh_token` no JSON (alinhado ao cliente em `apps/mobile/lib/api.ts`).
 */
export class RefreshDto {
  @IsString({ message: 'Refresh token deve ser uma string' })
  @IsNotEmpty({ message: 'Refresh token é obrigatório' })
  refresh_token!: string;
}
