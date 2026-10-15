import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  Validate,
  ValidateNested,
  ValidatorConstraint,
  ValidatorConstraintInterface,
} from 'class-validator';
import { isValidBrazilPhone } from '../../common/phone.util';

@ValidatorConstraint({ name: 'isBrazilPhoneRequired', async: false })
class IsBrazilPhoneRequiredConstraint implements ValidatorConstraintInterface {
  validate(value: unknown) {
    return typeof value === 'string' && value.trim().length > 0 && isValidBrazilPhone(value);
  }

  defaultMessage() {
    return 'Telefone é obrigatório (10 ou 11 dígitos com DDD)';
  }
}

export const CAREGIVER_WORK_PERIODS = ['MORNING', 'AFTERNOON', 'EVENING'] as const;
export type CaregiverWorkPeriodDto = (typeof CAREGIVER_WORK_PERIODS)[number];

export class CaregiverScheduleSlotDto {
  @IsInt({ message: 'Dia da semana deve ser inteiro (1=segunda ... 7=domingo)' })
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @IsIn(CAREGIVER_WORK_PERIODS, { message: 'Período deve ser MORNING, AFTERNOON ou EVENING' })
  period!: CaregiverWorkPeriodDto;

  @IsInt({ message: 'Início deve ser minutos desde meia-noite' })
  @Min(0)
  @Max(1439)
  startMinutes!: number;

  @IsInt({ message: 'Fim deve ser minutos desde meia-noite' })
  @Min(0)
  @Max(2880)
  endMinutes!: number;

  @IsOptional()
  @IsUUID('4', { message: 'healthUserId deve ser UUID valido' })
  healthUserId?: string | null;

  @IsOptional()
  @IsBoolean()
  isOvernight?: boolean;
}

export class CreateCaregiverDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  /** S3.P3: opcional; o telefone (obrigatorio) identifica o cuidador. */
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

  @IsString()
  @MinLength(8)
  password!: string;

  @IsString({ message: 'Telefone deve ser uma string' })
  @IsNotEmpty({ message: 'Telefone é obrigatório' })
  @Validate(IsBrazilPhoneRequiredConstraint)
  phone!: string;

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
