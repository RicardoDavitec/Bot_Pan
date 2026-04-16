import { Expose } from 'class-transformer';

export class LogoutResponseDto {
  @Expose()
  message!: string;
}
