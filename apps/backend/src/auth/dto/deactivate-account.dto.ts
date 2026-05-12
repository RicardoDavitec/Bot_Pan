import { IsOptional, IsString, MaxLength } from 'class-validator';

export class DeactivateAccountDto {
  @IsOptional()
  @IsString({ message: 'reason deve ser uma string' })
  @MaxLength(200, { message: 'reason deve ter no máximo 200 caracteres' })
  reason?: string;
}
