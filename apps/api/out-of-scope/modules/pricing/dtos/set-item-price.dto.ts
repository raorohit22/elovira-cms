import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class SetItemPriceDto {
  @IsString()
  @IsNotEmpty()
  priceListId: string;

  @IsString()
  @IsNotEmpty()
  itemId: string;

  @IsString()
  @IsNotEmpty()
  uomId: string;

  @IsNumber()
  @Min(0, { message: 'Item price rate cannot be negative' })
  rate: number;
}
