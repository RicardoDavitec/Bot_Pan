import { IsEnum, IsOptional } from 'class-validator';

export class AcknowledgeAlertDto {
  @IsEnum(['ACKNOWLEDGED', 'REJECTED'])
  @IsOptional()
  status?: 'ACKNOWLEDGED' | 'REJECTED' = 'ACKNOWLEDGED';
}
