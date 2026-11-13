import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateBinDto {
  @IsString()
  @IsNotEmpty()
  rackId: string;

  @IsString()
  @IsNotEmpty()
  binCode: string;

  @IsNumber()
  xCoord: number;

  @IsNumber()
  yCoord: number;

  @IsNumber()
  zCoord: number;

  @IsNumber()
  @Min(0.1)
  maxWeightKg: number;

  @IsNumber()
  @Min(0.001)
  maxVolumeM3: number;
}
