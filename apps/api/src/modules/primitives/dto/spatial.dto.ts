import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsArray, IsBoolean, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from 'class-validator';

export class CalculateDistanceDto {
  @ApiProperty({ example: 40.7128 })
  @IsNumber()
  lat1!: number;

  @ApiProperty({ example: -74.006 })
  @IsNumber()
  lon1!: number;

  @ApiProperty({ example: 34.0522 })
  @IsNumber()
  lat2!: number;

  @ApiProperty({ example: -118.2437 })
  @IsNumber()
  lon2!: number;
}

export class EvaluateGeofenceDto {
  @ApiProperty({ example: 'Central Logistics Hub' })
  @IsString()
  @IsNotEmpty()
  geofenceName!: string;

  @ApiProperty({ example: 40.7589 })
  @IsNumber()
  latitude!: number;

  @ApiProperty({ example: -73.9851 })
  @IsNumber()
  longitude!: number;

  @ApiProperty({
    example: [
      { lat: 40.77, lon: -74.0 },
      { lat: 40.77, lon: -73.96 },
      { lat: 40.74, lon: -73.96 },
      { lat: 40.74, lon: -74.0 },
    ],
    description: 'Polygonal vertex boundary points',
  })
  @IsArray()
  polygon!: { lat: number; lon: number }[];
}

export class CreateGeofenceZoneDto {
  @ApiProperty({ example: 'Main Clinic Campus' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiProperty({ example: 'GEO-MAIN-01' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  branchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ['CIRCLE', 'POLYGON'], default: 'CIRCLE' })
  @IsIn(['CIRCLE', 'POLYGON'])
  fenceType: 'CIRCLE' | 'POLYGON' = 'CIRCLE';

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  centerLatitude?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  centerLongitude?: number;

  @ApiPropertyOptional({ default: 250 })
  @IsOptional()
  @IsNumber()
  radiusMeters?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsArray()
  geometry?: Array<{ lat: number; lon: number }>;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  isRestricted?: boolean;
}

export class GeofenceCheckInDto {
  @ApiProperty({ example: 40.7128 })
  @IsNumber()
  latitude!: number;

  @ApiProperty({ example: -74.006 })
  @IsNumber()
  longitude!: number;

  @ApiPropertyOptional({ default: 'STAFF' })
  @IsOptional()
  @IsString()
  subjectType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subjectId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  subjectName?: string;
}
