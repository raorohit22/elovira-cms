/**
 * @fileoverview DTO for Ingesting Subject GPS/BLE Location Pings
 * @module modules/geofencing/dtos/location-ping.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsString,
  IsNotEmpty,
  IsEnum,
  IsOptional,
  IsNumber,
  Min,
  Max,
} from 'class-validator';
import { SubjectType } from '../geofencing.types';

export class LocationPingDto {
  @ApiProperty({
    description: 'Category of subject being tracked',
    enum: ['DRIVER', 'VEHICLE', 'ASSET', 'STAFF', 'PATIENT', 'VISITOR'],
    example: 'DRIVER',
  })
  @IsNotEmpty()
  @IsEnum(['DRIVER', 'VEHICLE', 'ASSET', 'STAFF', 'PATIENT', 'VISITOR'])
  subjectType!: SubjectType;

  @ApiProperty({ description: 'Unique identifier of the subject', example: 'drv_east_904' })
  @IsNotEmpty()
  @IsString()
  subjectId!: string;

  @ApiPropertyOptional({ description: 'Display name of the subject', example: 'Alex Mercer' })
  @IsOptional()
  @IsString()
  subjectName?: string;

  @ApiPropertyOptional({ description: 'Role or clearance level of the subject', example: 'FLEET_DRIVER' })
  @IsOptional()
  @IsString()
  subjectRole?: string;

  @ApiProperty({ description: 'Current latitude coordinate in decimal degrees', example: 19.0761 })
  @IsNotEmpty()
  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude!: number;

  @ApiProperty({ description: 'Current longitude coordinate in decimal degrees', example: 72.8778 })
  @IsNotEmpty()
  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude!: number;

  @ApiPropertyOptional({ description: 'Current instantaneous speed in km/h', example: 45.2 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  speedKmh?: number;

  @ApiPropertyOptional({ description: 'Timestamp when GPS/beacon ping was captured' })
  @IsOptional()
  @IsString()
  recordedAt?: string;

  @ApiPropertyOptional({ description: 'Device telemetry metadata (battery level, accuracy meters)' })
  @IsOptional()
  metadata?: Record<string, unknown>;
}
