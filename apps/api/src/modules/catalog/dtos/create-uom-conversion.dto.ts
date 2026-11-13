import { IsString, IsNotEmpty, IsNumber, Min } from 'class-validator';

export class CreateUomConversionDto {
  @IsString()
  @IsNotEmpty()
  fromUomId: string;

  @IsString()
  @IsNotEmpty()
  toUomId: string;

  @IsNumber()
  @Min(0.000001, { message: 'Conversion factor must be strictly positive' })
  conversionFactor: number;
}
