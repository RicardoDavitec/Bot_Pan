import { IsEnum, IsOptional } from 'class-validator';
import { RESPOSTA_ALERTA, TermoPtBr, termosAceitos } from '../../common/termos-ptbr';

export class AcknowledgeAlertDto {
  @TermoPtBr(RESPOSTA_ALERTA)
  @IsEnum(['ACKNOWLEDGED', 'REJECTED'], { message: `status deve ser ${termosAceitos(RESPOSTA_ALERTA)}` })
  @IsOptional()
  status?: 'ACKNOWLEDGED' | 'REJECTED' = 'ACKNOWLEDGED';
}
