import { IsNotEmpty, IsString, MaxLength, MinLength } from 'class-validator';

export class LeaveContactRoleDto {
  @IsString({ message: 'justification deve ser uma string' })
  @IsNotEmpty({ message: 'Justificativa é obrigatória' })
  @MinLength(5, { message: 'Justificativa deve ter no mínimo 5 caracteres' })
  @MaxLength(500, { message: 'Justificativa deve ter no máximo 500 caracteres' })
  justification!: string;
}
