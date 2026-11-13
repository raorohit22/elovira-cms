/**
 * @fileoverview Domain Types & Interfaces for Fixed Assets & Lifecycle Management
 * @module modules/assets/assets.types
 */

export type DepreciationMethod = 'STRAIGHT_LINE' | 'DOUBLE_DECLINING' | 'WRITTEN_DOWN_VALUE';
export type AssetLifecycleStatus = 'DRAFT' | 'SUBMITTED' | 'CAPITALIZED' | 'IN_MAINTENANCE' | 'DISPOSED' | 'SCRAPPED';
export type DisposalType = 'SCRAP' | 'SALE';

export interface AssetCategoryRecord {
  id: string;
  tenantId: string;
  categoryName: string;
  depreciationMethod: DepreciationMethod;
  usefulLifeMonths: number;
  fixedAssetAccountId?: string | null;
  accumulatedDeprAccountId?: string | null;
  deprExpenseAccountId?: string | null;
  cwipAccountId?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface AssetDepreciationScheduleRecord {
  id: string;
  tenantId: string;
  assetId: string;
  scheduleDate: Date;
  depreciationAmount: number;
  accumulatedAmount: number;
  bookValue: number;
  isPosted: boolean;
  journalEntryId?: string | null;
  createdAt: Date;
}

export interface AssetValueAdjustmentRecord {
  id: string;
  tenantId: string;
  assetId: string;
  adjustmentDate: Date;
  previousValue: number;
  adjustedValue: number;
  differenceAmount: number;
  reason: string;
  journalEntryId?: string | null;
  createdAt: Date;
}

export interface AssetDisposalRecord {
  id: string;
  tenantId: string;
  assetId: string;
  disposalDate: Date;
  disposalType: DisposalType;
  saleAmount: number;
  costCleared: number;
  accumulatedDeprCleared: number;
  netGainLoss: number;
  journalEntryId?: string | null;
  createdAt: Date;
}

export interface AssetMovementRecord {
  id: string;
  tenantId: string;
  assetId: string;
  movementDate: Date;
  fromLocation?: string | null;
  toLocation: string;
  fromCustodian?: string | null;
  toCustodian: string;
  remarks?: string | null;
  createdAt: Date;
}
