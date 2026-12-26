/**
 * @fileoverview Master Data Management (MDM) Request DTOs & Validation Schemas
 * @module modules/masters/dto/masters.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  MaxLength,
  Min,
} from 'class-validator';
import type { MasterLifecycleStatus } from '@elovira/contracts';

const LIFECYCLE_STATUSES: readonly MasterLifecycleStatus[] = ['Active', 'Inactive', 'Archived'];

export class UpsertReferenceMasterItemDto {
  @ApiProperty({ example: 'O_POS' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(64)
  code!: string;

  @ApiProperty({ example: 'O+' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(160)
  label!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  parentCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  sortOrder?: number;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES, default: 'Active' })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}

export class BulkMasterStatusDto {
  @ApiProperty({ type: [String] })
  @IsArray()
  @ArrayNotEmpty()
  @IsString({ each: true })
  idsOrCodes!: string[];

  @ApiProperty({ enum: LIFECYCLE_STATUSES })
  @IsIn(LIFECYCLE_STATUSES)
  status!: MasterLifecycleStatus;
}

export class UpsertPincodeDto {
  @ApiProperty({ example: '10001' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 'Chelsea / Midtown Medical Corridor' })
  @IsString()
  @IsNotEmpty()
  areaName!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  districtName?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  cityId?: string;

  @ApiProperty({ example: 'New York City' })
  @IsString()
  @IsNotEmpty()
  cityName!: string;

  @ApiPropertyOptional({ example: 'New York' })
  @IsOptional()
  @IsString()
  stateName?: string;

  @ApiProperty({ example: 'US' })
  @IsString()
  @IsNotEmpty()
  countryCode!: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertProcedureCatalogDto {
  @ApiProperty({ example: 'PROC-ECG-12' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: '12-Lead Electrocardiogram' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'CARDIOLOGY' })
  @IsOptional()
  @IsString()
  category?: string;

  @ApiPropertyOptional({ example: '93000' })
  @IsOptional()
  @IsString()
  snomedCptCode?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  specialtyName?: string;

  @ApiPropertyOptional({ default: 30 })
  @IsOptional()
  @IsInt()
  @Min(1)
  defaultDurationMinutes?: number;

  @ApiPropertyOptional({ default: 0 })
  @IsOptional()
  @IsNumber()
  @Min(0)
  basePrice?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertUomDto {
  @ApiProperty({ example: 'TAB' })
  @IsString()
  @IsNotEmpty()
  uomCode!: string;

  @ApiProperty({ example: 'Tablets' })
  @IsString()
  @IsNotEmpty()
  uomName!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isInteger?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertLabReferenceRangeDto {
  @ApiProperty()
  @IsString()
  @IsNotEmpty()
  labTestId!: string;

  @ApiProperty({ example: 'ADULT' })
  @IsString()
  @IsNotEmpty()
  ageGroup!: string;

  @ApiProperty({ enum: ['ANY', 'MALE', 'FEMALE'] })
  @IsIn(['ANY', 'MALE', 'FEMALE'])
  sex!: 'ANY' | 'MALE' | 'FEMALE';

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  minAgeYears?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  maxAgeYears?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  minValue?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  maxValue?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  criticalLow?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsNumber()
  criticalHigh?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  unit?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  referenceText?: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertPaymentMethodDto {
  @ApiProperty({ example: 'CREDIT_DEBIT_CARD' })
  @IsString()
  @IsOptional()
  code?: string;

  @ApiProperty({ example: 'Credit / Debit Card' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'CARD' })
  @IsOptional()
  @IsString()
  methodType?: string;

  @ApiPropertyOptional({ default: false })
  @IsOptional()
  @IsBoolean()
  requiresReference?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertExpenseCategoryDto {
  @ApiPropertyOptional({ example: 'CONSUMABLES' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ example: 'Medical Consumables' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  glAccountCode?: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertInsuranceProviderDto {
  @ApiProperty({ example: 'BLUESHIELD' })
  @IsString()
  @IsNotEmpty()
  code!: string;

  @ApiProperty({ example: 'BlueShield Health' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional({ example: 'PRIVATE_INSURER' })
  @IsOptional()
  @IsString()
  payerType?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  phone?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  email?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  portalUrl?: string;

  @ApiPropertyOptional({ default: 14 })
  @IsOptional()
  @IsInt()
  @Min(0)
  claimTurnaroundDays?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  coverageNotes?: string;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class UpsertCancellationReasonDto {
  @ApiPropertyOptional({ example: 'PATIENT_SCHEDULE_CONFLICT' })
  @IsOptional()
  @IsString()
  code?: string;

  @ApiProperty({ example: 'Patient schedule conflict' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ example: 'APPOINTMENT' })
  @IsOptional()
  @IsString()
  appliesTo?: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  isRequired?: boolean;

  @ApiPropertyOptional({ enum: LIFECYCLE_STATUSES })
  @IsOptional()
  @IsIn(LIFECYCLE_STATUSES)
  status?: MasterLifecycleStatus;
}

export class ImportMasterCsvDto {
  @ApiProperty({ description: 'Raw CSV content with header row' })
  @IsString()
  @IsNotEmpty()
  csvContent!: string;

  @ApiPropertyOptional({ default: true })
  @IsOptional()
  @IsBoolean()
  dryRun?: boolean;
}
