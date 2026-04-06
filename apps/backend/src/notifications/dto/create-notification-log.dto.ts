import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateNotificationLogDto {
  @IsString({ message: 'panicEventId deve ser uma string' })
  @IsNotEmpty({ message: 'panicEventId é obrigatório' })
  panicEventId!: string;

  @IsString({ message: 'targetToken deve ser uma string' })
  @IsNotEmpty({ message: 'targetToken é obrigatório' })
  targetToken!: string;

  @IsBoolean({ message: 'success deve ser boolean' })
  success!: boolean;

  @IsOptional()
  @IsString({ message: 'error deve ser uma string' })
  error?: string;
}
