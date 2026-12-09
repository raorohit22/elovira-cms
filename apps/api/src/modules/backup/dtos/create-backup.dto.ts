import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNotEmpty, IsObject, IsOptional, IsString } from 'class-validator';
import { BackupType } from '../backup.types';

export class CreateBackupDto {
  @ApiProperty({ description: 'Descriptive title of backup snapshot', example: 'Nightly Production Database Backup' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Backup snapshot category', enum: ['full', 'incremental', 'differential'], example: 'full' })
  @IsIn(['full', 'incremental', 'differential'])
  type!: BackupType;

  @ApiPropertyOptional({ description: 'Encrypt snapshot artifact at rest using tenant envelope key' })
  @IsOptional()
  @IsBoolean()
  encrypt?: boolean;

  @ApiPropertyOptional({ description: 'Arbitrary snapshot metadata (e.g. cluster version, tables included)' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
