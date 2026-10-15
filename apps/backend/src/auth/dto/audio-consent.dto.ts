import { IsBoolean, IsOptional, IsString, MaxLength } from 'class-validator';

export class AudioConsentDto {
  @IsBoolean({ message: 'granted deve ser verdadeiro ou falso' })
  granted!: boolean;

  @IsOptional()
  @IsString({ message: 'version deve ser uma string' })
  @MaxLength(32)
  version?: string;
}
