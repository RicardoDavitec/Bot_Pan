import { IsIn, IsOptional, IsString, Matches } from 'class-validator';
import { ACCOUNT_STATUSES, AccountStatus, USER_SERVICES } from '../../auth/auth.constants';

export class UpdateAccountStatusDto {
  @IsIn(ACCOUNT_STATUSES)
  accountStatus!: AccountStatus;

  @IsOptional()
  @IsString()
  @IsIn(USER_SERVICES, { message: 'service deve ser PANIC, HEALTH ou BOTH' })
  service?: 'PANIC' | 'HEALTH' | 'BOTH';

  @IsOptional()
  @IsString()
  @Matches(/^\d{0,12}$/, { message: 'sigsMatricula deve conter so digitos' })
  sigsMatricula?: string;
}
