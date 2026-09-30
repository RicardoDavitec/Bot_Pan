import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsBoolean,
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  Matches,
  IsIn,
} from 'class-validator';
import { PUBLIC_SIGNUP_ROLES, USER_SERVICES } from '../../auth/auth.constants';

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
  @MinLength(8, { message: 'Senha deve ter no mínimo 8 caracteres' })
  password!: string;

  /** @deprecated PF6: use profileType CONTATO. */
  @IsOptional()
  @IsBoolean({ message: 'supportOnly deve ser boolean' })
  supportOnly?: boolean;

  @IsOptional()
  @IsString({ message: 'service deve ser uma string' })
  @IsIn(USER_SERVICES, { message: 'service deve ser PANIC, HEALTH ou BOTH' })
  service?: 'PANIC' | 'HEALTH' | 'BOTH';

  /** @deprecated PF3: ignorado; contatos são convidados depois do cadastro. */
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

  @IsOptional()
  @IsString({ message: 'cep deve ser string' })
  cep?: string;

  @IsOptional()
  @IsString({ message: 'street deve ser string' })
  street?: string;

  @IsOptional()
  @IsString({ message: 'number deve ser string' })
  number?: string;

  @IsOptional()
  @IsString({ message: 'complement deve ser string' })
  complement?: string;

  @IsOptional()
  @IsString({ message: 'neighborhood deve ser string' })
  neighborhood?: string;

  @IsOptional()
  @IsString({ message: 'city deve ser string' })
  city?: string;

  @IsOptional()
  @IsString({ message: 'state deve ser string' })
  state?: string;

  @IsOptional()
  @IsString({ message: 'phone deve ser string' })
  phone?: string;

  /** `USER` é legado do APK anterior ao PF2 (equivale a TITULAR). */
  @IsOptional()
  @IsIn([...PUBLIC_SIGNUP_ROLES, 'USER'], {
    message: 'profileType deve ser TITULAR, CONTATO ou CUIDADOR',
  })
  profileType?: (typeof PUBLIC_SIGNUP_ROLES)[number] | 'USER';

  @IsOptional()
  @IsString({ message: 'signupJustification deve ser string' })
  @MaxLength(500, { message: 'signupJustification aceita no máximo 500 caracteres' })
  signupJustification?: string;

  /** Código do `ContactInvite` recebido por SMS/e-mail (link `?convite=`). */
  @IsOptional()
  @IsString({ message: 'inviteCode deve ser string' })
  @MaxLength(64, { message: 'inviteCode aceita no máximo 64 caracteres' })
  inviteCode?: string;
}
