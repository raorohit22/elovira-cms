import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class TransferSuppliedItemsDto {
  @IsString()
  @IsNotEmpty()
  rawItemId: string;

  @IsNumber()
  @Min(0.0001)
  transferQty: number;
}
