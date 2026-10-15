import { IsBoolean, IsIn, IsOptional, IsString, Matches, MaxLength } from 'class-validator';
import {
  ACCOUNT_STATUSES,
  USER_ROLES,
  USER_SERVICES,
  type AccountStatus,
  type UserRole,
} from '../../auth/auth.constants';

export class UpdateAccountStatusDto {
  @IsIn(ACCOUNT_STATUSES)
  accountStatus!: AccountStatus;

  @IsOptional()
  @IsString()
  @IsIn(USER_ROLES, { message: 'role deve ser TITULAR, CONTATO, CUIDADOR, OPERADOR ou ADMIN_MASTER' })
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  contact?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(USER_SERVICES, { message: 'service deve ser PANIC, HEALTH ou BOTH' })
  service?: 'PANIC' | 'HEALTH' | 'BOTH';

  @IsOptional()
  @IsString()
  @Matches(/^\d{0,12}$/, { message: 'sigsMatricula deve conter so digitos' })
  sigsMatricula?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500, { message: 'rejectedReason deve ter no maximo 500 caracteres' })
  rejectedReason?: string;
}
