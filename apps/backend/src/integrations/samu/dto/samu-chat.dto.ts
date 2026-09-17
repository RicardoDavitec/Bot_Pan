import { IsOptional, IsString, MinLength } from 'class-validator';

export class PostSamuChatDto {
  @IsString()
  @MinLength(1)
  attendanceId!: string;

  @IsString()
  @MinLength(1)
  body!: string;
}

export class ListSamuChatQuery {
  @IsString()
  @MinLength(1)
  attendanceId!: string;

  @IsOptional()
  @IsString()
  after?: string;
}
