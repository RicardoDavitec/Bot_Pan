import { IsObject, IsOptional, IsString, IsNotEmpty } from 'class-validator';

export class CreateAuditLogDto {
  @IsString({ message: 'action deve ser uma string' })
  @IsNotEmpty({ message: 'action é obrigatório' })
  action!: string;

  @IsString({ message: 'entityType deve ser uma string' })
  @IsNotEmpty({ message: 'entityType é obrigatório' })
  entityType!: string;

  @IsOptional()
  @IsString({ message: 'entityId deve ser uma string' })
  entityId?: string;

  @IsOptional()
  @IsObject({ message: 'metadata deve ser um objeto' })
  metadata?: Record<string, unknown>;
}
