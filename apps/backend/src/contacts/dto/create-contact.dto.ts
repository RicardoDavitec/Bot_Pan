import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  Matches,
  Validate,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isValidBrazilPhone } from '../../common/phone.util';

@ValidatorConstraint({ name: 'isBrazilPhoneOptional', async: false })
class IsBrazilPhoneOptionalConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    if (value === undefined || value === null || value === '') {
      return true;
    }
    return typeof value === 'string' && isValidBrazilPhone(value);
  }

  defaultMessage() {
    return 'Telefone deve ter 10 ou 11 dígitos (DDD + número)';
  }
}

export class CreateContactDto {
  @IsString({ message: 'Nome deve ser uma string' })
  @IsNotEmpty({ message: 'Nome é obrigatório' })
  name!: string;

  @IsString({ message: 'CPF deve ser uma string' })
  @IsNotEmpty({ message: 'CPF é obrigatório' })
  @Matches(/^\d{11}$/, { message: 'CPF deve conter 11 dígitos' })
  cpf!: string;

  @IsOptional()
  @IsString({ message: 'Telefone deve ser uma string' })
  @Validate(IsBrazilPhoneOptionalConstraint)
  phone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email deve ser um endereço de email válido' })
  email?: string;

  @IsOptional()
  @IsString({ message: 'contactUserId deve ser uma string' })
  contactUserId?: string;
}
