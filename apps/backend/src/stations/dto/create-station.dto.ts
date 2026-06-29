import {
  IsBoolean,
  IsEmail,
  IsIn,
  IsNumber,
  IsOptional,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';

export const STATION_KINDS = ['FIXED', 'MOBILE'] as const;
export type StationKindDto = (typeof STATION_KINDS)[number];

export const STATION_SERVICES = ['PANIC', 'HEALTH', 'ADMINISTRATIVE'] as const;
export type StationServiceDto = (typeof STATION_SERVICES)[number];

export class CreateStationDto {
  @IsString()
  @MinLength(2)
  @MaxLength(120)
  name!: string;

  @IsIn(STATION_KINDS, { message: 'Tipo deve ser FIXED ou MOBILE' })
  kind!: StationKindDto;

  @IsOptional()
  @IsIn(STATION_SERVICES, { message: 'Servico deve ser PANIC, HEALTH ou ADMINISTRATIVE' })
  service?: StationServiceDto;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;

  @IsOptional()
  @IsString()
  @MaxLength(120)
  contactName?: string;

  @IsOptional()
  @IsString()
  @MaxLength(20)
  contactPhone?: string;

  @IsOptional()
  @IsEmail({}, { message: 'E-mail de contato invalido' })
  @MaxLength(120)
  contactEmail?: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  scheduleNotes?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Latitude deve ser numerica' })
  @Min(-90)
  @Max(90)
  latitude?: number;

  @IsOptional()
  @IsNumber({}, { message: 'Longitude deve ser numerica' })
  @Min(-180)
  @Max(180)
  longitude?: number;

  @IsOptional()
  @IsBoolean()
  active?: boolean;

  @IsOptional()
  @IsUUID('4', { message: 'trackerUserId deve ser UUID valido' })
  trackerUserId?: string | null;

  @IsOptional()
  @IsNumber({}, { message: 'garageLatitude deve ser numerica' })
  @Min(-90)
  @Max(90)
  garageLatitude?: number | null;

  @IsOptional()
  @IsNumber({}, { message: 'garageLongitude deve ser numerica' })
  @Min(-180)
  @Max(180)
  garageLongitude?: number | null;

  @IsOptional()
  @IsNumber({}, { message: 'operationalLatitude deve ser numerica' })
  @Min(-90)
  @Max(90)
  operationalLatitude?: number | null;

  @IsOptional()
  @IsNumber({}, { message: 'operationalLongitude deve ser numerica' })
  @Min(-180)
  @Max(180)
  operationalLongitude?: number | null;
}
