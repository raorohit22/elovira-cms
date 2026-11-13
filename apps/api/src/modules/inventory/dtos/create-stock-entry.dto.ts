import { IsString, IsNotEmpty, IsIn, IsNumber, IsOptional } from 'class-validator';
import { StockVoucherType } from '../inventory.types';

export class CreateStockEntryDto {
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsString()
  @IsNotEmpty()
  warehouseId: string;

  @IsIn(['RECEIPT', 'ISSUE', 'TRANSFER', 'ADJUSTMENT'])
  voucherType: StockVoucherType;

  @IsString()
  @IsNotEmpty()
  voucherNo: string;

  @IsNumber()
  actualQty: number; // positive = stock in, negative = stock out

  @IsNumber()
  @IsOptional()
  incomingRate?: number; // required for receipts/adjustments if adding stock

  @IsString()
  @IsOptional()
  batchNo?: string;

  @IsString()
  @IsOptional()
  serialNo?: string;
}
