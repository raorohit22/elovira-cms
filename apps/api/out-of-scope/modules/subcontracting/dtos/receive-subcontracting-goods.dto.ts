import { IsString, IsNotEmpty, IsNumber, Min, IsOptional } from 'class-validator';

export class ReceiveSubcontractingGoodsDto {
  @IsString()
  @IsNotEmpty()
  scrNumber: string;

  @IsNumber()
  @Min(0.0001)
  receivedQty: number;

  @IsNumber()
  @IsOptional()
  @Min(0)
  rejectedQty?: number;
}
