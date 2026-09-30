import { IsNotEmpty, IsOptional, IsString, MaxLength } from 'class-validator';

/** Pessoa escolhida na busca por nome (`GET /contacts/search`). */
export class CreateContactDto {
  @IsString({ message: 'contactUserId deve ser uma string' })
  @IsNotEmpty({ message: 'Escolha a pessoa na busca ou use a entrada manual' })
  contactUserId!: string;

  /** Apelido do titular para o contato («Mãe», «Vizinho»). */
  @IsOptional()
  @IsString({ message: 'displayName deve ser uma string' })
  @MaxLength(80, { message: 'Apelido aceita no máximo 80 caracteres' })
  displayName?: string;
}
