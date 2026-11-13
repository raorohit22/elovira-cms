import { IsString, IsOptional, IsNumber, Min, IsBoolean } from 'class-validator';

export class ConvertLeadDto {
  @IsOptional()
  @IsString()
  customerId?: string;

  @IsOptional()
  @IsString()
  customerCode?: string;

  @IsOptional()
  @IsString()
  customerName?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  creditLimit?: number;

  @IsOptional()
  @IsString()
  currency?: string;

  @IsOptional()
  @IsBoolean()
  createDeal?: boolean;

  @IsOptional()
  @IsString()
  dealName?: string;

  @IsOptional()
  @IsNumber()
  @Min(0)
  dealAmount?: number;
}
