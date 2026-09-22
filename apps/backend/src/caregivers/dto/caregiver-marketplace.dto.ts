import { Type } from 'class-transformer';
import {
  IsArray,
  IsInt,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';

export class ScheduleWindowDto {
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  startMinutes?: number;

  @IsOptional()
  @IsInt()
  @Min(0)
  @Max(1440)
  endMinutes?: number;
}

export class SearchCaregiversDto {
  @IsOptional()
  @IsString()
  @MaxLength(120)
  name?: string;

  @IsOptional()
  @IsUUID()
  titularUserId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ScheduleWindowDto)
  windows!: ScheduleWindowDto[];
}

export class DaySlotDto {
  @IsUUID()
  healthUserId!: string;

  @IsInt()
  @Min(0)
  @Max(1439)
  startMinutes!: number;

  @IsInt()
  @Min(1)
  @Max(1440)
  endMinutes!: number;
}

export class ReplaceDayScheduleDto {
  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DaySlotDto)
  slots!: DaySlotDto[];
}

export class CreateHireRequestDto {
  @IsUUID()
  caregiverUserId!: string;

  @IsOptional()
  @IsUUID()
  titularUserId?: string;

  @IsInt()
  @Min(1)
  @Max(7)
  dayOfWeek!: number;

  @IsInt()
  @Min(0)
  @Max(1439)
  startMinutes!: number;

  @IsInt()
  @Min(1)
  @Max(1440)
  endMinutes!: number;
}

export class DirectMessageDto {
  @IsUUID()
  caregiverUserId!: string;

  @IsOptional()
  @IsUUID()
  titularUserId?: string;

  @IsString()
  @MinLength(1)
  @MaxLength(2000)
  body!: string;
}
