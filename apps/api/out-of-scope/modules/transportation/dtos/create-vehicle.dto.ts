import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateVehicleDto {
  @IsString()
  @IsNotEmpty()
  plateNumber: string;

  @IsString()
  @IsNotEmpty()
  vehicleType: string;

  @IsNumber()
  @Min(1)
  maxPayloadKg: number;

  @IsNumber()
  @Min(0.1)
  maxCubicM: number;
}
