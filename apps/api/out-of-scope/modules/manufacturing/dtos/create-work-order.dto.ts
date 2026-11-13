import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateWorkOrderDto {
  @IsString()
  @IsNotEmpty()
  workOrderNumber: string;

  @IsString()
  @IsNotEmpty()
  bomId: string;

  @IsNumber()
  @Min(1)
  qtyToProduce: number;

  @IsString()
  @IsNotEmpty()
  sourceWarehouseId: string;

  @IsString()
  @IsNotEmpty()
  targetWarehouseId: string;
}
