import { IsString, IsNotEmpty, IsDateString, IsArray, ValidateNested, IsNumber, IsIn, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { WaypointType } from '../transportation.types';

export class WaypointDto {
  @IsNumber()
  sequenceIndex: number;

  @IsIn(['PICKUP', 'DROPOFF', 'CHECKPOINT'])
  waypointType: WaypointType;

  @IsString()
  @IsNotEmpty()
  locationName: string;

  @IsNumber()
  latitude: number;

  @IsNumber()
  longitude: number;
}

export class CreateTransportOrderDto {
  @IsString()
  @IsNotEmpty()
  trackingNumber: string;

  @IsDateString()
  scheduledPickupAt: string;

  @IsString()
  @IsOptional()
  originReferenceId?: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => WaypointDto)
  waypoints: WaypointDto[];
}
