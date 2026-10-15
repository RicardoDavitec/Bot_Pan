import { IsIn, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';
import { Glossario, TermoPtBr } from '../../common/termos-ptbr';

const MOTIVO_ENCERRAMENTO: Glossario<'TENTATIVA_FRUSTRADA' | 'CONTATO_EFETIVO' | 'INATIVIDADE'> = {
  TENTATIVA_FRUSTRADA: ['TENTATIVA_FRUSTRADA', 'SEM_RESPOSTA', 'NINGUEM_ATENDEU'],
  CONTATO_EFETIVO: ['CONTATO_EFETIVO', 'CONTATO_REALIZADO', 'ATENDIDO'],
  INATIVIDADE: ['INATIVIDADE', 'SEM_ATIVIDADE'],
};

const RESULTADO_TENTATIVA: Glossario<'ATENDEU' | 'NAO_ATENDEU'> = {
  ATENDEU: ['ATENDEU', 'CONTATO_EFETIVO', 'FALOU'],
  NAO_ATENDEU: ['NAO_ATENDEU', 'SEM_RESPOSTA', 'CAIXA_POSTAL', 'TELEFONE_INVALIDO'],
};

export class ContactAttemptDto {
  @IsUUID('4', { message: 'targetUserId deve ser um UUID' })
  targetUserId!: string;

  @TermoPtBr(RESULTADO_TENTATIVA)
  @IsIn(Object.keys(RESULTADO_TENTATIVA), { message: 'outcome deve ser ATENDEU ou NAO_ATENDEU' })
  outcome!: 'ATENDEU' | 'NAO_ATENDEU';

  @IsOptional()
  @IsString()
  @MaxLength(30)
  channel?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  note?: string;
}

export class OperatorCloseDto {
  @TermoPtBr(MOTIVO_ENCERRAMENTO)
  @IsIn(Object.keys(MOTIVO_ENCERRAMENTO), {
    message: 'reason deve ser TENTATIVA_FRUSTRADA, CONTATO_EFETIVO ou INATIVIDADE',
  })
  reason!: 'TENTATIVA_FRUSTRADA' | 'CONTATO_EFETIVO' | 'INATIVIDADE';

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  note?: string;
}
