import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

/** Só atributos do vínculo; dados pessoais pertencem ao `User` do contato. */
export class UpdateContactDto {
  @IsOptional()
  @IsString({ message: 'displayName deve ser uma string' })
  @MaxLength(80, { message: 'Apelido aceita no máximo 80 caracteres' })
  displayName?: string;

  @IsOptional()
  @IsBoolean({ message: 'voiceAlertOptIn deve ser boolean' })
  voiceAlertOptIn?: boolean;
}
