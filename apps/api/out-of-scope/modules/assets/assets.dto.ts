/**
 * @fileoverview Data Transfer Objects for Fixed Assets Lifecycle
 * @module modules/assets/assets.dto
 */

import { DepreciationMethod, DisposalType } from './assets.types';

export interface CreateAssetCategoryDto {
  categoryName: string;
  depreciationMethod?: DepreciationMethod;
  usefulLifeMonths: number;
  fixedAssetAccountId?: string;
  accumulatedDeprAccountId?: string;
  deprExpenseAccountId?: string;
  cwipAccountId?: string;
}

export interface CapitalizeAssetDto {
  capitalizationDate?: string;
  fiscalYearId?: string;
}

export interface AdjustAssetValueDto {
  assetId: string;
  adjustmentDate: string;
  adjustedValue: number;
  reason: string;
  fiscalYearId?: string;
}

export interface DisposeAssetDto {
  assetId: string;
  disposalDate: string;
  disposalType: DisposalType;
  saleAmount?: number;
  gainLossAccountId?: string;
  clearingAccountId?: string;
  fiscalYearId?: string;
}

export interface MoveAssetDto {
  assetId: string;
  toLocation: string;
  toCustodian: string;
  remarks?: string;
}
