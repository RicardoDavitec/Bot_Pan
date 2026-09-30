import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  MaxLength,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isValidBrazilPhone } from '../../common/phone.util';

@ValidatorConstraint({ name: 'isBrazilPhone', async: false })
class IsBrazilPhoneConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    return typeof value === 'string' && isValidBrazilPhone(value);
  }

  defaultMessage() {
    return 'Celular deve ter 10 ou 11 dígitos (DDD + número)';
  }
}

/** Entrada manual: vira vínculo se o celular/CPF já tem conta, senão convite por SMS e e-mail. */
export class InviteContactDto {
  @IsString({ message: 'Nome deve ser uma string' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  @MaxLength(120, { message: 'Nome aceita no máximo 120 caracteres' })
  name!: string;

  @IsString({ message: 'Celular deve ser uma string' })
  @Validate(IsBrazilPhoneConstraint)
  phone!: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email deve ser um endereço de email válido' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'CPF deve ser uma string' })
  @Matches(/^\d{11}$/, { message: 'CPF deve conter 11 dígitos' })
  cpf?: string;

  @IsOptional()
  @IsString({ message: 'displayName deve ser uma string' })
  @MaxLength(80, { message: 'Apelido aceita no máximo 80 caracteres' })
  displayName?: string;
}
