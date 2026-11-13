import { IsString, IsNotEmpty, IsArray, ValidateNested, IsNumber, Min } from 'class-validator';
import { Type } from 'class-transformer';

export class DeliveryNoteItemDto {
  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsNumber()
  @Min(0.0001)
  deliveredQty: number;
}

export class CreateDeliveryNoteDto {
  @IsString()
  @IsNotEmpty()
  deliveryNumber: string;

  @IsString()
  @IsNotEmpty()
  salesOrderId: string;

  @IsString()
  @IsNotEmpty()
  warehouseId: string;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DeliveryNoteItemDto)
  items: DeliveryNoteItemDto[];
}
