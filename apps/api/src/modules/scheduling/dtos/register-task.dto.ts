import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsObject } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

/**
 * Data Transfer Object for registering a scheduled automated background task.
 */
export class RegisterTaskDto {
  @ApiProperty({ description: 'Human-readable title of the task', example: 'Daily System Cleanup' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ description: 'Standard 5-part cron syntax expression', example: '0 0 * * *' })
  @IsString()
  @IsNotEmpty()
  cronExpression!: string;

  @ApiProperty({ description: 'Target subsystem service identifier', example: 'cleanup-service' })
  @IsString()
  @IsNotEmpty()
  targetService!: string;

  @ApiProperty({ description: 'Target action to dispatch', example: 'purgeExpiredTokens' })
  @IsString()
  @IsNotEmpty()
  action!: string;

  @ApiPropertyOptional({ description: 'Arbitrary execution parameters payload', example: { dryRun: false } })
  @IsOptional()
  @IsObject()
  payload?: Record<string, unknown>;

  @ApiPropertyOptional({ description: 'IANA Timezone format string', example: 'UTC', default: 'UTC' })
  @IsOptional()
  @IsString()
  timezone?: string;

  @ApiPropertyOptional({ description: 'Whether task is currently enabled', example: true, default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}
