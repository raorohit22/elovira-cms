import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsNumber, IsString } from 'class-validator';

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
