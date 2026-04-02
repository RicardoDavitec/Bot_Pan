import {
  IsIn,
  IsNotEmpty,
  IsOptional,
  IsString,
} from 'class-validator';

export class CreateDeviceTokenDto {
  @IsOptional()
  @IsString({ message: 'ownerType deve ser uma string' })
  @IsIn(['USER', 'CONTACT'], {
    message: 'ownerType deve ser USER ou CONTACT',
  })
  ownerType?: string;

  @IsOptional()
  @IsString({ message: 'ownerId deve ser uma string' })
  ownerId?: string;

  @IsString({ message: 'platform deve ser uma string' })
  @IsIn(['android', 'ios', 'web'], {
    message: 'platform deve ser android, ios ou web',
  })
  platform!: string;

  @IsString({ message: 'token deve ser uma string' })
  @IsNotEmpty({ message: 'token é obrigatório' })
  token!: string;
}