import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MinLength,
  Matches,
  IsIn,
} from 'class-validator';

/**
 * DTO para validação de registro de novo usuário
 * Email, CPF, senha e nome obrigatórios
 */
export class RegisterDto {
  @IsEmail({}, { message: 'Email deve ser um endereço de email válido' })
  @IsNotEmpty({ message: 'Email é obrigatório' })
  email!: string;

  @IsString({ message: 'CPF deve ser uma string' })
  @IsNotEmpty({ message: 'CPF é obrigatório' })
  @Matches(/^\d{11}$/, { message: 'CPF deve conter 11 dígitos' })
  cpf!: string;

  @IsString({ message: 'Nome deve ser uma string' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  name!: string;

  @IsString({ message: 'Senha deve ser uma string' })
  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @MinLength(6, { message: 'Senha deve ter no mínimo 6 caracteres' })
  password!: string;

  @IsOptional()
  @IsBoolean({ message: 'supportOnly deve ser boolean' })
  supportOnly?: boolean;

  @IsOptional()
  @IsArray({ message: 'contactCpfs deve ser um array' })
  @ArrayMaxSize(3, { message: 'contactCpfs aceita no máximo 3 CPFs' })
  @ArrayUnique({ message: 'contactCpfs não pode conter CPFs repetidos' })
  @Matches(/^\d{11}$/, {
    each: true,
    message: 'Cada CPF em contactCpfs deve conter 11 dígitos',
  })
  contactCpfs?: string[];

  @IsOptional()
  @IsString({ message: 'registrationSource deve ser uma string' })
  @IsIn(['OPEN_APP', 'SELF_REGISTERED'], {
    message: 'registrationSource deve ser OPEN_APP ou SELF_REGISTERED',
  })
  registrationSource?: 'OPEN_APP' | 'SELF_REGISTERED';
}
