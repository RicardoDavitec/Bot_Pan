import { Type } from 'class-transformer';
import {
  ArrayMinSize,
  IsArray,
  IsBoolean,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CaregiverScheduleSlotDto } from './create-caregiver.dto';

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
  @IsString()
  @MaxLength(20)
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
  @ArrayMinSize(1, { message: 'Informe ao menos um horário de atendimento' })
  @ValidateNested({ each: true })
  @Type(() => CaregiverScheduleSlotDto)
  schedules?: CaregiverScheduleSlotDto[];
}
