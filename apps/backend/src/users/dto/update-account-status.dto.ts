import { IsIn } from 'class-validator';
import { ACCOUNT_STATUSES, AccountStatus } from '../../auth/auth.constants';

export class UpdateAccountStatusDto {
  @IsIn(ACCOUNT_STATUSES)
  accountStatus!: AccountStatus;
}
