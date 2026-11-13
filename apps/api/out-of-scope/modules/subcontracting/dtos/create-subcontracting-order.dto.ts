import { IsString, IsNotEmpty, IsNumber, Min, IsArray, ValidateNested, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';

export class SuppliedItemInputDto {
  @IsString()
  @IsNotEmpty()
  rawItemId: string;

  @IsNumber()
  @Min(0.0001)
  requiredQty: number;

  @IsNumber()
  @Min(0)
  unitCost: number;
}

export class CreateSubcontractingOrderDto {
  @IsString()
  @IsNotEmpty()
  scoNumber: string;

  @IsString()
  @IsNotEmpty()
  supplierId: string;

  @IsString()
  @IsNotEmpty()
  finishedItemId: string;

  @IsString()
  @IsNotEmpty()
  bomId: string;

  @IsNumber()
  @Min(0.0001)
  qtyToProduce: number;

  @IsNumber()
  @Min(0)
  serviceRate: number;

  @IsString()
  @IsNotEmpty()
  sourceWarehouseId: string;

  @IsString()
  @IsNotEmpty()
  vendorWarehouseId: string;

  @IsString()
  @IsNotEmpty()
  targetWarehouseId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SuppliedItemInputDto)
  suppliedItems: SuppliedItemInputDto[];
}
