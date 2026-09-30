import { IsOptional, IsString, MaxLength } from 'class-validator';

export class EndContactDto {
  @IsOptional()
  @IsString({ message: 'Motivo deve ser uma string' })
  @MaxLength(500, { message: 'Motivo aceita no máximo 500 caracteres' })
  reason?: string;
}
