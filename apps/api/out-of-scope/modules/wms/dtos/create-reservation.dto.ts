import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateReservationDto {
  @IsString()
  @IsNotEmpty()
  binId: string;

  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsNumber()
  @Min(0.0001)
  reservedQty: number;

  @IsNumber()
  @Min(0.001)
  unitWeightKg: number;

  @IsNumber()
  @Min(0.0001)
  unitVolumeM3: number;

  @IsString()
  @IsNotEmpty()
  orderId: string;

  @IsNumber()
  @Min(1)
  ttlHours?: number; // default 4 hours
}
