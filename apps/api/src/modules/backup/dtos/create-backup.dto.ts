import { IsString, IsNotEmpty, IsIn, IsOptional, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { BackupType } from '../backup.types';

export class CreateBackupDto {
  @ApiProperty({ description: 'Descriptive title of backup snapshot', example: 'Nightly Production Database Backup' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Backup snapshot category', enum: ['full', 'incremental', 'differential'], example: 'full' })
  @IsIn(['full', 'incremental', 'differential'])
  type!: BackupType;

  @ApiPropertyOptional({ description: 'Arbitrary snapshot metadata (e.g. cluster version, tables included)' })
  @IsOptional()
  @IsObject()
  metadata?: Record<string, unknown>;
}
