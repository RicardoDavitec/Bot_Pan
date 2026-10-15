import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, MaxLength, Min } from 'class-validator';
import { TRAIL_SOURCES, type TrailSource } from '../../config/panic.config';

export class CreateSubEventDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'latitude deve ser um numero' })
  latitude!: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'longitude deve ser um numero' })
  longitude!: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'accuracyM deve ser um numero' })
  @Min(0, { message: 'accuracyM deve ser maior ou igual a zero' })
  accuracyM!: number;

  /** S1.P1 (SUG-001): ilegível ou ausente vira o horário do servidor; nunca recusa socorro. */
  @IsOptional()
  @IsString({ message: 'capturedAt deve ser uma string' })
  @MaxLength(64)
  capturedAt?: string;

  @IsOptional()
  @IsString({ message: 'addressStreet deve ser uma string' })
  addressStreet?: string;

  @IsOptional()
  @IsString({ message: 'addressNeighborhood deve ser uma string' })
  addressNeighborhood?: string;

  @IsOptional()
  @IsString({ message: 'addressCity deve ser uma string' })
  addressCity?: string;

  @IsOptional()
  @IsString({ message: 'addressState deve ser uma string' })
  addressState?: string;

  /** S4.P4 (SUG-021): LIVE (padrao), OFFLINE_SYNC (fila do APK) ou MANUAL. */
  @IsOptional()
  @IsIn(TRAIL_SOURCES, { message: 'source deve ser LIVE, OFFLINE_SYNC ou MANUAL' })
  source?: TrailSource;
}
