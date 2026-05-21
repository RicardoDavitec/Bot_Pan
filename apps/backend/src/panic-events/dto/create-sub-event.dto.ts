import { Type } from 'class-transformer';
import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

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

  @IsDateString({}, { message: 'capturedAt deve ser uma data ISO valida' })
  capturedAt!: string;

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
}