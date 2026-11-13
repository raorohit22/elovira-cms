/**
 * @fileoverview Domain Types & Interfaces for Subcontracting & Outside Job-Work Processing
 * @module modules/subcontracting/subcontracting.types
 */

export type SubcontractingOrderStatus = 'DRAFT' | 'SUBMITTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED';

export interface SuppliedItemRecord {
  id: string;
  tenantId: string;
  scoId: string;
  rawItemId: string;
  requiredQty: number;
  dispatchedQty: number;
  consumedQty: number;
  unitCost: number;
}

export interface SubcontractingOrderRecord {
  id: string;
  tenantId: string;
  scoNumber: string;
  supplierId: string;
  finishedItemId: string;
  bomId: string;
  qtyToProduce: number;
  serviceRate: number;
  totalServiceAmount: number;
  sourceWarehouseId: string;
  vendorWarehouseId: string;
  targetWarehouseId: string;
  status: SubcontractingOrderStatus;
  suppliedItems: SuppliedItemRecord[];
  createdAt: Date;
  updatedAt: Date;
}

export interface SubcontractingReceiptRecord {
  id: string;
  tenantId: string;
  scrNumber: string;
  scoId: string;
  supplierId: string;
  receivedQty: number;
  acceptedQty: number;
  rejectedQty: number;
  serviceCost: number;
  rawMaterialCost: number;
  totalValuationCost: number;
  status: 'COMPLETED';
  createdAt: Date;
}
