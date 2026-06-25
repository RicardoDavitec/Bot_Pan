import { IsDateString, IsNumber, IsOptional, Max, Min } from 'class-validator';

export class ReportStationPositionDto {
  @IsNumber({}, { message: 'Latitude deve ser numerica' })
  @Min(-90)
  @Max(90)
  latitude!: number;

  @IsNumber({}, { message: 'Longitude deve ser numerica' })
  @Min(-180)
  @Max(180)
  longitude!: number;

  @IsOptional()
  @IsNumber({}, { message: 'Precisao deve ser numerica' })
  @Min(0)
  accuracyM?: number;

  @IsOptional()
  @IsDateString({}, { message: 'capturedAt deve ser ISO8601' })
  capturedAt?: string;
}
