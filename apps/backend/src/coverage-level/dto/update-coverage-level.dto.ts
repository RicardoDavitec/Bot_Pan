import { Type } from 'class-transformer';
import { IsBoolean, IsIn, IsInt, IsOptional } from 'class-validator';

/** PUT /coverage/level — só ADMIN_MASTER (F2.S140.P2). */
export class UpdateCoverageLevelDto {
  @Type(() => Number)
  @IsInt()
  @IsIn([1, 2, 3, 4])
  level!: 1 | 2 | 3 | 4;

  /**
   * Obrigatório `true` ao escolher nível 1 (Simplório).
   * Sem isso a API responde 400 com o aviso de risco.
   */
  @IsOptional()
  @IsBoolean()
  acknowledgeN1Risk?: boolean;
}
