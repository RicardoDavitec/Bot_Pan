import { IsOptional, IsString } from 'class-validator';

export class SamuImportDto {
  @IsString()
  samuProtocol!: string;

  @IsOptional()
  @IsString()
  samuAttendanceId?: string;
}
