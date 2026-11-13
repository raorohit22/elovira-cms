import { IsString, IsNotEmpty, IsDateString, IsArray, ValidateNested, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class SalesOrderItemDto {
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsNumber()
  @Min(0.0001, { message: 'Quantity must be strictly positive' })
  qty: number;

  @IsNumber()
  @Min(0, { message: 'Unit price cannot be negative' })
  unitPrice: number;
}

export class CreateSalesOrderDto {
  @IsString()
  @IsNotEmpty()
  soNumber: string;

  @IsString()
  @IsNotEmpty()
  customerId: string;

  @IsDateString()
  orderDate: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => SalesOrderItemDto)
  items: SalesOrderItemDto[];
}
