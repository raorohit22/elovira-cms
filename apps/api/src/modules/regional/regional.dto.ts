/**
 * @fileoverview Data Transfer Objects for Regional Compliance, Taxes & Fiscalization
 * @module modules/regional/regional.dto
 */

import { IsString, IsNotEmpty, IsOptional, IsNumber, IsBoolean, IsEnum, Min } from 'class-validator';
import { RegionalCountryCode, RegionalTaxType, RegionalInvoiceType } from './regional.types';

export class CreateComplianceProfileDto {
  @IsString()
  @IsNotEmpty()
  countryCode!: RegionalCountryCode;

  @IsString()
  @IsNotEmpty()
  taxId!: string;

  @IsString()
  @IsNotEmpty()
  companyLegalName!: string;

  @IsString()
  @IsOptional()
  addressLine?: string;

  @IsString()
  @IsOptional()
  city?: string;

  @IsString()
  @IsOptional()
  state?: string;

  @IsString()
  @IsOptional()
  postalCode?: string;

  @IsString()
  @IsOptional()
  currency?: string;

  @IsBoolean()
  @IsOptional()
  isActive?: boolean;
}

export class CreateTaxRuleDto {
  @IsString()
  @IsNotEmpty()
  ruleName!: string;

  @IsString()
  @IsNotEmpty()
  countryCode!: RegionalCountryCode;

  @IsString()
  @IsNotEmpty()
  taxType!: RegionalTaxType;

  @IsNumber()
  @Min(0)
  rate!: number;

  @IsBoolean()
  @IsOptional()
  isInterState?: boolean;

  @IsBoolean()
  @IsOptional()
  isReverseCharge?: boolean;

  @IsString()
  @IsOptional()
  hsnSacCode?: string;

  @IsString()
  @IsOptional()
  glTaxAccountId?: string;
}

export class UpdateTaxRuleDto {
  @IsString()
  @IsOptional()
  ruleName?: string;

  @IsString()
  @IsOptional()
  countryCode?: RegionalCountryCode;

  @IsString()
  @IsOptional()
  taxType?: RegionalTaxType;

  @IsNumber()
  @Min(0)
  @IsOptional()
  rate?: number;

  @IsBoolean()
  @IsOptional()
  isInterState?: boolean;

  @IsBoolean()
  @IsOptional()
  isReverseCharge?: boolean;

  @IsString()
  @IsOptional()
  hsnSacCode?: string;
}

export class CreateWithholdingRuleDto {
  @IsString()
  @IsNotEmpty()
  sectionCode!: string;

  @IsString()
  @IsNotEmpty()
  sectionName!: string;

  @IsNumber()
  @Min(0)
  rate!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  thresholdAmount?: number;

  @IsString()
  @IsOptional()
  glAccountId?: string;
}

export class CalculateTaxDto {
  @IsString()
  @IsNotEmpty()
  countryCode!: RegionalCountryCode;

  @IsNumber()
  @Min(0)
  subtotal!: number;

  @IsString()
  @IsOptional()
  fromState?: string;

  @IsString()
  @IsOptional()
  toState?: string;

  @IsString()
  @IsOptional()
  hsnSacCode?: string;

  @IsBoolean()
  @IsOptional()
  isReverseCharge?: boolean;
}

export class CalculateWithholdingDto {
  @IsString()
  @IsNotEmpty()
  sectionCode!: string;

  @IsNumber()
  @Min(0)
  billAmount!: number;

  @IsNumber()
  @Min(0)
  @IsOptional()
  ytdAmount?: number;
}

export class GenerateEInvoiceDto {
  @IsString()
  @IsNotEmpty()
  invoiceId!: string;

  @IsString()
  @IsNotEmpty()
  invoiceNumber!: string;

  @IsString()
  @IsOptional()
  invoiceType?: RegionalInvoiceType;

  @IsString()
  @IsNotEmpty()
  issueDate!: string;

  @IsString()
  @IsNotEmpty()
  sellerName!: string;

  @IsString()
  @IsNotEmpty()
  sellerTaxId!: string;

  @IsString()
  @IsOptional()
  buyerName?: string;

  @IsString()
  @IsOptional()
  buyerTaxId?: string;

  @IsNumber()
  @Min(0)
  totalAmount!: number;

  @IsNumber()
  @Min(0)
  taxAmount!: number;

  @IsString()
  @IsNotEmpty()
  countryCode!: RegionalCountryCode;
}
