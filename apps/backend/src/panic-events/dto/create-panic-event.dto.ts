import { Type } from 'class-transformer';
import { IsDateString, IsNumber, IsOptional, IsString, Min } from 'class-validator';

export class CreatePanicEventDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'latitude deve ser um número' })
  latitude!: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'longitude deve ser um número' })
  longitude!: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'accuracyM deve ser um número' })
  @Min(0, { message: 'accuracyM deve ser maior ou igual a zero' })
  accuracyM!: number;

  @IsDateString({}, { message: 'capturedAt deve ser uma data ISO válida' })
  capturedAt!: string;

  @IsOptional()
  @IsString({ message: 'audioUrl deve ser uma string' })
  audioUrl?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'audioDurationS deve ser um número' })
  @Min(1, { message: 'audioDurationS deve ser maior que zero' })
  audioDurationS?: number;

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
