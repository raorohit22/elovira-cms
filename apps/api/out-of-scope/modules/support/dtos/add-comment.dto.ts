import { IsString, IsNotEmpty, IsOptional, IsBoolean } from 'class-validator';

export class AddCommentDto {
  @IsString()
  @IsNotEmpty()
  authorId: string;

  @IsString()
  @IsNotEmpty()
  commentText: string;

  @IsOptional()
  @IsBoolean()
  isInternal?: boolean;

  @IsOptional()
  @IsBoolean()
  isFirstResponse?: boolean;
}
