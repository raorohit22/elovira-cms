import { IsString, IsNotEmpty, IsOptional, IsBoolean, IsIn, IsNumber, Min } from 'class-validator';
import { ValuationMethod, ItemStatus } from '../catalog.types';

export class CreateItemDto {
  @IsString()
  @IsNotEmpty()
  itemCode: string;

  @IsString()
  @IsNotEmpty()
  itemName: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  categoryId?: string;

  @IsString()
  @IsNotEmpty()
  defaultUomId: string;

  @IsBoolean()
  @IsOptional()
  isStockItem?: boolean;

  @IsIn(['MOVING_AVERAGE', 'FIFO'])
  @IsOptional()
  valuationMethod?: ValuationMethod;

  @IsNumber()
  @Min(0, { message: 'Standard rate cannot be negative' })
  @IsOptional()
  standardRate?: number;

  @IsIn(['ACTIVE', 'INACTIVE', 'DISCONTINUED'])
  @IsOptional()
  status?: ItemStatus;

  @IsOptional()
  barcodes?: string[];
}
