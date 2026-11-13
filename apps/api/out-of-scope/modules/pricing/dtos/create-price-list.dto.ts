import { IsString, IsNotEmpty, IsBoolean, IsOptional } from 'class-validator';

export class CreatePriceListDto {
  @IsString()
  @IsNotEmpty()
  priceListName: string;

  @IsString()
  @IsNotEmpty()
  currency: string;

  @IsBoolean()
  @IsOptional()
  isBuying?: boolean;

  @IsBoolean()
  @IsOptional()
  isSelling?: boolean;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}
