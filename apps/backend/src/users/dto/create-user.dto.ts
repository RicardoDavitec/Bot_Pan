import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MinLength,
} from 'class-validator';
import {
  ACCOUNT_STATUSES,
  USER_ROLES,
  USER_SERVICES,
  type AccountStatus,
  type UserRole,
} from '../../auth/auth.constants';

export class CreateUserDto {
  @IsString({ message: 'Nome deve ser uma string' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  name!: string;

  @IsEmail({}, { message: 'Email deve ser um endereço de email válido' })
  @IsNotEmpty({ message: 'Email é obrigatório' })
  email!: string;

  @IsString({ message: 'CPF deve ser uma string' })
  @IsNotEmpty({ message: 'CPF é obrigatório' })
  @Matches(/^\d{11}$/, { message: 'CPF deve conter 11 dígitos' })
  cpf!: string;

  @IsString({ message: 'Senha deve ser uma string' })
  @IsNotEmpty({ message: 'Senha é obrigatória' })
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  password!: string;

  @IsOptional()
  @IsString({ message: 'Role deve ser uma string' })
  @IsIn(USER_ROLES, { message: 'role deve ser TITULAR, CONTATO, CUIDADOR, OPERADOR ou ADMIN_MASTER' })
  role?: UserRole;

  @IsOptional()
  @IsString({ message: 'accountStatus deve ser uma string' })
  @IsIn(ACCOUNT_STATUSES, { message: 'accountStatus deve ser PENDING, ACTIVE, REJECTED ou INACTIVE' })
  accountStatus?: AccountStatus;

  @IsOptional()
  @IsBoolean({ message: 'contact deve ser boolean' })
  contact?: boolean;

  /** @deprecated PF6: use accountStatus INACTIVE. */
  @IsOptional()
  @IsBoolean({ message: 'Active deve ser boolean' })
  active?: boolean;

  /** @deprecated PF6: use role CONTATO. */
  @IsOptional()
  @IsBoolean({ message: 'supportOnly deve ser boolean' })
  supportOnly?: boolean;

  @IsOptional()
  @IsString({ message: 'service deve ser uma string' })
  @IsIn(USER_SERVICES, { message: 'service deve ser PANIC, HEALTH ou BOTH' })
  service?: 'PANIC' | 'HEALTH' | 'BOTH';

  @IsOptional()
  @IsString({ message: 'registrationSource deve ser uma string' })
  @IsIn(['ASSISTED_PANEL', 'OPEN_APP', 'SELF_REGISTERED'], {
    message: 'registrationSource deve ser ASSISTED_PANEL, OPEN_APP ou SELF_REGISTERED',
  })
  registrationSource?: 'ASSISTED_PANEL' | 'OPEN_APP' | 'SELF_REGISTERED';

  @IsOptional()
  @IsString({ message: 'CEP deve ser uma string' })
  cep?: string;

  @IsOptional()
  @IsString({ message: 'Rua deve ser uma string' })
  street?: string;

  @IsOptional()
  @IsString({ message: 'Número deve ser uma string' })
  number?: string;

  @IsOptional()
  @IsString({ message: 'Complemento deve ser uma string' })
  complement?: string;

  @IsOptional()
  @IsString({ message: 'Bairro deve ser uma string' })
  neighborhood?: string;

  @IsOptional()
  @IsString({ message: 'Cidade deve ser uma string' })
  city?: string;

  @IsOptional()
  @IsString({ message: 'Estado deve ser uma string' })
  state?: string;

  @IsOptional()
  @IsString({ message: 'Telefone deve ser uma string' })
  phone?: string;

  @IsOptional()
  @IsString({ message: 'sigsMatricula deve ser uma string' })
  @Matches(/^\d{0,12}$/, { message: 'sigsMatricula deve conter so digitos' })
  sigsMatricula?: string;
}