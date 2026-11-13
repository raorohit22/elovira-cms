import { ApiProperty } from '@nestjs/swagger';
import { IsBoolean, IsIn, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { AutoRepeatFrequency } from '../auto-repeat.types';

export class CreateAutoRepeatDto {
  @ApiProperty({ example: 'Invoice', description: 'Target entity type to clone recurringly' })
  @IsString()
  @IsNotEmpty()
  entityType!: string;

  @ApiProperty({ example: 'inv_101', description: 'Base document ID to use as recurring template' })
  @IsString()
  @IsNotEmpty()
  referenceId!: string;

  @ApiProperty({ example: 'MONTHLY', enum: ['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'] })
  @IsIn(['DAILY', 'WEEKLY', 'MONTHLY', 'QUARTERLY', 'YEARLY'])
  frequency!: AutoRepeatFrequency;

  @ApiProperty({ example: '2026-11-01', description: 'Starting date for recurrence' })
  @IsString()
  @IsNotEmpty()
  startDate!: string;

  @ApiProperty({ example: '2027-11-01', required: false, description: 'Optional sunset date' })
  @IsOptional()
  @IsString()
  endDate?: string;

  @ApiProperty({ example: true, description: 'Whether generated documents should be automatically submitted' })
  @IsBoolean()
  autoSubmit!: boolean;
}
