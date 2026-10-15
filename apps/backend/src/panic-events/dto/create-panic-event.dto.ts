import { Type } from 'class-transformer';
import {
  IsIn,
  IsNumber,
  IsUUID,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import { MODO_ACIONAMENTO, PERFIL_RISCO, TIPO_EVENTO, TermoPtBr, termosAceitos } from '../../common/termos-ptbr';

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

  /** S1.P1 (SUG-001): ilegível ou ausente vira o horário do servidor; nunca recusa socorro. */
  @IsOptional()
  @IsString({ message: 'capturedAt deve ser uma string' })
  @MaxLength(64)
  capturedAt?: string;

  @IsOptional()
  @TermoPtBr(TIPO_EVENTO)
  @IsString({ message: 'eventType deve ser uma string' })
  @IsIn(Object.keys(TIPO_EVENTO), {
    message: `eventType deve ser ${termosAceitos(TIPO_EVENTO)}`,
  })
  eventType?: string;

  @IsOptional()
  @IsString({ message: 'deviceIdentifier deve ser uma string' })
  deviceIdentifier?: string;

  /** S4.P6 (SUG-018): cuidador aciona em nome do titular vinculado (o evento pertence ao titular). */
  @IsOptional()
  @IsUUID('4', { message: 'onBehalfOfUserId deve ser um UUID' })
  onBehalfOfUserId?: string;

  @IsOptional()
  @TermoPtBr(MODO_ACIONAMENTO)
  @IsString({ message: 'triggerMode deve ser uma string' })
  @IsIn(Object.keys(MODO_ACIONAMENTO), {
    message: `triggerMode deve ser ${termosAceitos(MODO_ACIONAMENTO)}`,
  })
  triggerMode?: string;

  @IsOptional()
  @TermoPtBr(PERFIL_RISCO)
  @IsString({ message: 'healthRiskProfile deve ser uma string' })
  @IsIn(Object.keys(PERFIL_RISCO), {
    message: `healthRiskProfile deve ser ${termosAceitos(PERFIL_RISCO)}`,
  })
  healthRiskProfile?: string;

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
