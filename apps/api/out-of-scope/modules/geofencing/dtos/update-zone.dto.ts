/**
 * @fileoverview DTO for Updating Enterprise Geofence Zones
 * @module modules/geofencing/dtos/update-zone.dto
 */

import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  IsEnum,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { GeofenceStatus, GeoPoint } from '../geofencing.types';
import { GeoPointDto } from './create-zone.dto';

export class UpdateZoneDto {
  @ApiPropertyOptional({ description: 'Updated geofence zone name' })
  @IsOptional()
  @IsString()
  name?: string;

  @ApiPropertyOptional({ description: 'Updated zone description' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    description: 'Updated ordered vertices defining polygonal boundary',
    type: [GeoPointDto],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GeoPointDto)
  geometry?: GeoPoint[];

  @ApiPropertyOptional({ description: 'Updated center latitude' })
  @IsOptional()
  @IsNumber()
  centerLatitude?: number;

  @ApiPropertyOptional({ description: 'Updated center longitude' })
  @IsOptional()
  @IsNumber()
  centerLongitude?: number;

  @ApiPropertyOptional({ description: 'Updated radius in meters' })
  @IsOptional()
  @IsNumber()
  radiusMeters?: number;

  @ApiPropertyOptional({ description: 'Updated fill hex color' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ description: 'Updated stroke hex color' })
  @IsOptional()
  @IsString()
  strokeColor?: string;

  @ApiPropertyOptional({ description: 'Updated maximum speed limit in km/h' })
  @IsOptional()
  @IsNumber()
  speedLimitKmh?: number;

  @ApiPropertyOptional({ description: 'Updated dwell threshold in minutes' })
  @IsOptional()
  @IsNumber()
  dwellThresholdMinutes?: number;

  @ApiPropertyOptional({ description: 'Trigger on entry' })
  @IsOptional()
  @IsBoolean()
  triggerOnEntry?: boolean;

  @ApiPropertyOptional({ description: 'Trigger on exit' })
  @IsOptional()
  @IsBoolean()
  triggerOnExit?: boolean;

  @ApiPropertyOptional({ description: 'Access restriction flag' })
  @IsOptional()
  @IsBoolean()
  isRestricted?: boolean;

  @ApiPropertyOptional({ description: 'Authorized roles', type: [String] })
  @IsOptional()
  @IsArray()
  allowedRoles?: string[];

  @ApiPropertyOptional({
    description: 'Lifecycle status',
    enum: ['ACTIVE', 'INACTIVE', 'ARCHIVED'],
  })
  @IsOptional()
  @IsEnum(['ACTIVE', 'INACTIVE', 'ARCHIVED'])
  status?: GeofenceStatus;

  @ApiPropertyOptional({ description: 'Custom extensible metadata JSON' })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
