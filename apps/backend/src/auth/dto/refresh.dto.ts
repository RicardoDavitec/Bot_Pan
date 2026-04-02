import { IsNotEmpty, IsString } from 'class-validator';

/**
 * DTO para validação de refresh token
 * Refresh token obrigatório para gerar novo access token
 */
export class RefreshDto {
  @IsString({ message: 'Refresh token deve ser uma string' })
  @IsNotEmpty({ message: 'Refresh token é obrigatório' })
  refreshToken!: string;
}
