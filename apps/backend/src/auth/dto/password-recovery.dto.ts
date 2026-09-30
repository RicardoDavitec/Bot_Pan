import { IsNotEmpty, IsString, Matches, MaxLength, MinLength } from 'class-validator';

export class PasswordStartDto {
  /** E-mail ou CPF do cadastro. */
  @IsString({ message: 'Informe e-mail ou CPF' })
  @IsNotEmpty({ message: 'Informe e-mail ou CPF' })
  @MaxLength(200)
  identifier!: string;
}

export class PasswordCompleteDto extends PasswordStartDto {
  @IsString()
  @Matches(/^\d{6}$/, { message: 'O código tem 6 dígitos' })
  code!: string;

  @IsString()
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  newPassword!: string;
}
