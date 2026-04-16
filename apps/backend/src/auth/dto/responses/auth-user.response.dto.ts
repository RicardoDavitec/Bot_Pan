import { Expose } from 'class-transformer';

/**
 * Usuário público (sem secrets) — serializado em camelCase para o app mobile.
 */
export class AuthUserResponseDto {
  @Expose() id!: string;
  @Expose() name!: string;
  @Expose() email!: string;
  @Expose() cpf!: string;
  @Expose() role!: string;
  @Expose() active!: boolean;
  @Expose() supportOnly!: boolean;
  @Expose() registrationSource?: string;
  @Expose() cep?: string | null;
  @Expose() street?: string | null;
  @Expose() number?: string | null;
  @Expose() complement?: string | null;
  @Expose() neighborhood?: string | null;
  @Expose() city?: string | null;
  @Expose() state?: string | null;
  @Expose() createdAt?: Date;
}
