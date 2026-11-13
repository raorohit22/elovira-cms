import { IsString, IsNotEmpty, IsIn, IsNumber, Min, Max, IsBoolean, IsOptional } from 'class-validator';
import { TaxType } from '../pricing.types';

export class CreateTaxRuleDto {
  @IsString()
  @IsNotEmpty()
  taxCode: string;

  @IsString()
  @IsNotEmpty()
  taxName: string;

  @IsIn(['VAT', 'GST', 'SALES_TAX'])
  taxType: TaxType;

  @IsNumber()
  @Min(0)
  @Max(100)
  ratePercent: number;

  @IsString()
  @IsOptional()
  accountCode?: string;

  @IsBoolean()
  @IsOptional()
  isDefault?: boolean;
}
