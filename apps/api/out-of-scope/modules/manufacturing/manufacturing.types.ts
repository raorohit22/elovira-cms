/**
 * @fileoverview Domain Types & Interfaces for Manufacturing & Production MRP (Wave 4.1)
 * @module modules/manufacturing/manufacturing.types
 * @description
 * Defines workstations, multi-level Bill of Materials (BOM), production Work Orders,
 * and acyclic hierarchy tree validation inspired by ERPNext Manufacturing.
 */

export type WorkOrderStatus = 'DRAFT' | 'SUBMITTED' | 'IN_PROCESS' | 'COMPLETED' | 'STOPPED';

export interface WorkstationRecord {
  id: string;
  tenantId: string;
  workstationName: string;
  hourRate: number;
  capacity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BOMItemRecord {
  id: string;
  bomId: string;
  itemId: string;
  qtyPerUnit: number;
  scrapPercentage: number;
  costRate: number;
  lineCost: number;
}

export interface BillOfMaterialsRecord {
  id: string;
  tenantId: string;
  bomNumber: string;
  itemId: string; // The finished/assembled SKU
  quantity: number; // Base assembly batch quantity (usually 1)
  isActive: boolean;
  isDefault: boolean;
  totalCost: number;
  items: BOMItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface WorkOrderRecord {
  id: string;
  tenantId: string;
  workOrderNumber: string;
  productionItemId: string;
  bomId: string;
  qtyToProduce: number;
  producedQty: number;
  status: WorkOrderStatus;
  sourceWarehouseId: string; // Where raw materials are issued from
  targetWarehouseId: string; // Where finished assemblies are deposited
  createdAt: Date;
  updatedAt: Date;
}
