/**
 * @fileoverview Query Filter DTOs for Geofence Events and Reports
 * @module modules/geofencing/dtos/geofence-query.dto
 */

import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString, IsNumber } from 'class-validator';
import { Type } from 'class-transformer';

export class GeofenceEventQueryDto {
  @ApiPropertyOptional({ description: 'Filter events for a specific subject ID' })
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional({ description: 'Filter events for a specific geofence zone ID' })
  @IsOptional()
  @IsString()
  geofenceId?: string;

  @ApiPropertyOptional({
    description: 'Filter by event type',
    enum: ['ENTERED', 'EXITED', 'DWELLED', 'SPEED_VIOLATION', 'SECURITY_BREACH'],
  })
  @IsOptional()
  @IsString()
  eventType?: string;

  @ApiPropertyOptional({ description: 'ISO 8601 lower bound timestamp' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ description: 'ISO 8601 upper bound timestamp' })
  @IsOptional()
  @IsString()
  to?: string;

  @ApiPropertyOptional({ description: 'Page limit (default 50, max 200)' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  limit?: number;

  @ApiPropertyOptional({ description: 'Page offset' })
  @IsOptional()
  @IsNumber()
  @Type(() => Number)
  offset?: number;
}

export class DwellReportQueryDto {
  @ApiPropertyOptional({ description: 'ISO 8601 start of reporting window' })
  @IsOptional()
  @IsString()
  from?: string;

  @ApiPropertyOptional({ description: 'ISO 8601 end of reporting window' })
  @IsOptional()
  @IsString()
  to?: string;
}
