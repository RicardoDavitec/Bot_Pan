import { IsBoolean, IsIn, IsOptional, IsString, Matches } from 'class-validator';
import { ACCOUNT_STATUSES, AccountStatus, USER_SERVICES } from '../../auth/auth.constants';

const ASSIGNABLE_ROLES = ['USER', 'ADMIN', 'ADMIN_MASTER'] as const;

export class UpdateAccountStatusDto {
  @IsIn(ACCOUNT_STATUSES)
  accountStatus!: AccountStatus;

  @IsOptional()
  @IsString()
  @IsIn(ASSIGNABLE_ROLES, { message: 'role deve ser USER, ADMIN ou ADMIN_MASTER' })
  role?: 'USER' | 'ADMIN' | 'ADMIN_MASTER';

  @IsOptional()
  @IsBoolean()
  supportOnly?: boolean;

  @IsOptional()
  @IsString()
  @IsIn(USER_SERVICES, { message: 'service deve ser PANIC, HEALTH ou BOTH' })
  service?: 'PANIC' | 'HEALTH' | 'BOTH';

  @IsOptional()
  @IsString()
  @Matches(/^\d{0,12}$/, { message: 'sigsMatricula deve conter so digitos' })
  sigsMatricula?: string;
}
