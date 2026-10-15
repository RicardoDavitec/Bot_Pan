import { Type } from 'class-transformer';
import { IsIn, IsNumber, IsOptional, IsString, IsUUID } from 'class-validator';
import { TIPO_EVENTO, TermoPtBr, termosAceitos } from '../../../common/termos-ptbr';

export class RequestSamuSosDto {
  @IsOptional()
  @TermoPtBr(TIPO_EVENTO)
  @IsIn(Object.keys(TIPO_EVENTO), { message: `eventType deve ser ${termosAceitos(TIPO_EVENTO)}` })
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

  @IsOptional()
  @IsUUID('4')
  patientBotPanUserId?: string;
}
