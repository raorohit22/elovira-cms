import { IsString, IsNotEmpty, IsNumber, Min, Max, IsBoolean, IsOptional } from 'class-validator';

export class CreateGeofenceDto {
  @IsString()
  @IsNotEmpty()
  name: string;

  @IsNumber()
  @Min(-90)
  @Max(90)
  centerLat: number;

  @IsNumber()
  @Min(-180)
  @Max(180)
  centerLng: number;

  @IsNumber()
  @Min(10)
  radiusMeters: number;

  @IsOptional()
  @IsBoolean()
  alertOnExit?: boolean;

  @IsOptional()
  @IsBoolean()
  alertOnEnter?: boolean;
}
