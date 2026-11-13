import { IsString, IsNotEmpty, IsNumber, Min, Max, IsOptional, IsEnum, IsDateString } from 'class-validator';
import { EngineStatus } from '../telematics.types';

export class IngestPingDto {
  @IsString()
  @IsNotEmpty()
  vehicleId: string;

  @IsOptional()
  @IsString()
  driverId?: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  latitude: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  longitude: number;

  @IsNumber()
  @Min(0)
  speedKmh: number;

  @IsNumber()
  @Min(0)
  @Max(360)
  headingDegrees: number;

  @IsOptional()
  @IsNumber()
  altitudeMeters?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  odometerKm?: number;

  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(100)
  fuelPercent?: number;

  @IsEnum(['OFF', 'IDLE', 'MOVING'])
  engineStatus: EngineStatus;

  @IsOptional()
  @IsDateString()
  recordedAt?: string;
}
