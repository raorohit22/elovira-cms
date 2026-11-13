import { IsString, IsNotEmpty, IsIn, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { SecurityThreatLevel } from '../security-ops.types';

export class CreateAlertDto {
  @ApiProperty({ description: 'Incident severity level', enum: ['low', 'medium', 'high', 'critical'], example: 'high' })
  @IsIn(['low', 'medium', 'high', 'critical'])
  threatLevel!: SecurityThreatLevel;

  @ApiProperty({ description: 'Threat classification event type', example: 'BRUTE_FORCE_AUTH' })
  @IsString()
  @IsNotEmpty()
  eventType!: string;

  @ApiProperty({ description: 'Incident details and forensics context', example: '10 consecutive failed password attempts detected' })
  @IsString()
  @IsNotEmpty()
  description!: string;

  @ApiPropertyOptional({ description: 'Source client IP address', example: '203.0.113.195' })
  @IsOptional()
  @IsString()
  sourceIp?: string;

  @ApiPropertyOptional({ description: 'Target user ID impacted', example: 'usr_target_1' })
  @IsOptional()
  @IsString()
  userId?: string;
}
