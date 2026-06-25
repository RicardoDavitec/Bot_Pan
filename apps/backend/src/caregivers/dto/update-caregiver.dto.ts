import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  MaxLength,
  MinLength,
  Validate,
  ValidateNested,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isValidBrazilPhone } from '../../common/phone.util';
import { CaregiverScheduleSlotDto } from './create-caregiver.dto';

@ValidatorConstraint({ name: 'isBrazilPhoneRequiredWhenPresent', async: false })
class IsBrazilPhoneRequiredWhenPresentConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    if (value === undefined || value === null) {
      return true;
    }
    return typeof value === 'string' && value.trim().length > 0 && isValidBrazilPhone(value);
  }

  defaultMessage() {
    return 'Telefone é obrigatório (10 ou 11 dígitos com DDD)';
  }
}

export class UpdateCaregiverDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsString()
  @MinLength(5)
  @MaxLength(120)
  email?: string;

  @IsOptional()
  @IsString()
  @MinLength(11)
  @MaxLength(11)
  cpf?: string;

  @IsOptional()
  @IsString()
  @MinLength(8)
  password?: string;

  @IsOptional()
  @IsString({ message: 'Telefone deve ser uma string' })
  @IsNotEmpty({ message: 'Telefone é obrigatório' })
  @Validate(IsBrazilPhoneRequiredWhenPresentConstraint)
  phone?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  notes?: string;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsArray()
  @IsUUID('4', { each: true, message: 'healthUserIds deve conter UUIDs válidos' })
  healthUserIds?: string[];

  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CaregiverScheduleSlotDto)
  schedules?: CaregiverScheduleSlotDto[];
}
