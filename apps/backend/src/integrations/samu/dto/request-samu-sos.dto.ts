import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString } from 'class-validator';

export class RequestSamuSosDto {
  @IsOptional()
  @IsIn(['PANIC', 'HEALTH'])
  eventType?: 'PANIC' | 'HEALTH';

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  latitude?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  longitude?: number;

  @IsOptional()
  @IsString()
  occurrenceAddress?: string;
}
