import { IsNotEmpty, IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

/**
 * DTO para validação de credenciais de login
 * Email e senha obrigatórios
 */
export class LoginDto {
  /** S3.P3: e-mail, CPF ou telefone celular (campo mantem o nome por compatibilidade com o APK). */
  @IsString({ message: 'Informe e-mail, CPF ou telefone' })
  @IsNotEmpty({ message: 'Informe e-mail, CPF ou telefone' })
  email!: string;

  @IsString({ message: 'Senha deve ser uma string' })
  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @MinLength(6, { message: 'Senha deve ter no mínimo 6 caracteres' })
  password!: string;

  /** S3.P4: versao dos termos aceitos no cliente (checkbox do app/portal). */
  @IsOptional()
  @IsString()
  @MaxLength(32)
  consentVersion?: string;
}
