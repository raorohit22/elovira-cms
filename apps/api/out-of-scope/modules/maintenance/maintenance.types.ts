/**
 * @fileoverview Domain Types & Interfaces for Fleet & Asset Maintenance (Wave 5.1)
 * @module modules/maintenance/maintenance.types
 * @description
 * Defines fixed assets, preventative maintenance schedules, odometer-driven servicing,
 * work orders, spare parts consumption, and straight-line/double-declining depreciation.
 */

export type AssetCategory = 'VEHICLE' | 'EQUIPMENT' | 'MACHINERY' | 'FACILITY';
export type AssetStatus = 'ACTIVE' | 'IN_MAINTENANCE' | 'DISPOSED';
export type DepreciationMethod = 'STRAIGHT_LINE' | 'DOUBLE_DECLINING';
export type WorkOrderStatus = 'OPEN' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface AssetRecord {
  id: string;
  tenantId: string;
  assetCode: string;
  assetName: string;
  category: AssetCategory;
  vehicleId?: string | null;
  purchaseDate: Date;
  purchaseCost: number;
  currentValue: number;
  salvageValue: number;
  usefulLifeMonths: number;
  depreciationMethod: DepreciationMethod;
  currentOdometerKm?: number | null;
  status: AssetStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface MaintenanceScheduleRecord {
  id: string;
  tenantId: string;
  assetId: string;
  taskName: string;
  intervalDays?: number | null;
  intervalKm?: number | null;
  lastPerformedDate?: Date | null;
  lastPerformedKm?: number | null;
  nextDueDate?: Date | null;
  nextDueKm?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkOrderPartItem {
  itemId: string;
  qty: number;
  unitCost: number;
  lineTotal: number;
}

export interface MaintenanceWorkOrderRecord {
  id: string;
  tenantId: string;
  workOrderNumber: string;
  assetId: string;
  scheduleId?: string | null;
  description: string;
  status: WorkOrderStatus;
  laborCost: number;
  partsCost: number;
  totalCost: number;
  partsUsed: WorkOrderPartItem[];
  odometerReadingKm?: number | null;
  completedAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface InspectionCheckItem {
  checkItem: string;
  passed: boolean;
  remarks?: string;
}

export interface InspectionRecord {
  id: string;
  tenantId: string;
  assetId: string;
  inspectorId: string;
  odometerKm: number;
  checklist: InspectionCheckItem[];
  allPassed: boolean;
  createdAt: Date;
}
