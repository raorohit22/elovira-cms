import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UploadFileMetadataDto {
  @ApiProperty({ example: 'annual_report.pdf' })
  @IsString()
  @IsNotEmpty()
  originalName: string;

  @ApiProperty({ example: 'application/pdf' })
  @IsString()
  @IsNotEmpty()
  mimeType: string;

  @ApiProperty({ example: true, description: 'True if access requires tenant authorization checks' })
  @IsBoolean()
  @IsOptional()
  isPrivate?: boolean = true;
}
