/**
 * @fileoverview DTO for Defining Enterprise Geofence Zones
 * @module modules/geofencing/dtos/create-zone.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumber,
  IsBoolean,
  IsArray,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { GeofenceType, GeoPoint } from '../geofencing.types';

export class GeoPointDto {
  @ApiProperty({ description: 'Latitude coordinate in decimal degrees', example: 19.076 })
  @IsNumber()
  lat!: number;

  @ApiProperty({ description: 'Longitude coordinate in decimal degrees', example: 72.8777 })
  @IsNumber()
  lng!: number;
}

export class CreateZoneDto {
  @ApiProperty({ description: 'Human-readable geofence zone name', example: 'Main Logistics Terminal' })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({ description: 'Unique code / slug for the geofence', example: 'ZONE_LOGISTICS_HUB_01' })
  @IsNotEmpty()
  @IsString()
  code!: string;

  @ApiPropertyOptional({ description: 'Detailed zone description and operating rules' })
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({
    description: 'Boundary geometry type',
    enum: ['POLYGON', 'CIRCLE'],
    example: 'POLYGON',
  })
  @IsNotEmpty()
  @IsEnum(['POLYGON', 'CIRCLE'])
  fenceType!: GeofenceType;

  @ApiPropertyOptional({
    description: 'Ordered vertices defining polygonal boundary (minimum 3 coordinates)',
    type: [GeoPointDto],
    example: [
      { lat: 19.076, lng: 72.877 },
      { lat: 19.077, lng: 72.877 },
      { lat: 19.077, lng: 72.878 },
      { lat: 19.076, lng: 72.878 },
    ],
  })
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => GeoPointDto)
  geometry?: GeoPoint[];

  @ApiPropertyOptional({ description: 'Center latitude for circular geofences', example: 19.076 })
  @IsOptional()
  @IsNumber()
  centerLatitude?: number;

  @ApiPropertyOptional({ description: 'Center longitude for circular geofences', example: 72.8777 })
  @IsOptional()
  @IsNumber()
  centerLongitude?: number;

  @ApiPropertyOptional({ description: 'Radius in meters for circular geofences', example: 250 })
  @IsOptional()
  @IsNumber()
  radiusMeters?: number;

  @ApiPropertyOptional({ description: 'Display fill hex color', example: '#3B82F6' })
  @IsOptional()
  @IsString()
  color?: string;

  @ApiPropertyOptional({ description: 'Display stroke hex color', example: '#1D4ED8' })
  @IsOptional()
  @IsString()
  strokeColor?: string;

  @ApiPropertyOptional({ description: 'Maximum allowable speed within zone in km/h', example: 30 })
  @IsOptional()
  @IsNumber()
  speedLimitKmh?: number;

  @ApiPropertyOptional({ description: 'Dwell time alert threshold in minutes', example: 15 })
  @IsOptional()
  @IsNumber()
  dwellThresholdMinutes?: number;

  @ApiPropertyOptional({ description: 'Trigger event on boundary entry', default: true })
  @IsOptional()
  @IsBoolean()
  triggerOnEntry?: boolean;

  @ApiPropertyOptional({ description: 'Trigger event on boundary exit', default: true })
  @IsOptional()
  @IsBoolean()
  triggerOnExit?: boolean;

  @ApiPropertyOptional({ description: 'Restrict access to designated roles only', default: false })
  @IsOptional()
  @IsBoolean()
  isRestricted?: boolean;

  @ApiPropertyOptional({
    description: 'List of authorized roles allowed inside restricted zone',
    type: [String],
    example: ['SECURITY_ADMIN', 'FLEET_MANAGER'],
  })
  @IsOptional()
  @IsArray()
  allowedRoles?: string[];

  @ApiPropertyOptional({ description: 'Custom extensible metadata JSON' })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
