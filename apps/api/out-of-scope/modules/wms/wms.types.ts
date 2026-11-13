/**
 * @fileoverview Domain Types & Interfaces for 3D Warehouse WMS Module (Wave 3.1)
 * @module modules/wms/wms.types
 * @description
 * Precision warehouse spatial management inspired by Fleetbase Pallet:
 * - 3D Euclidean coordinates (Aisle, Rack, Shelf, Bin)
 * - Volume (m³) and Weight (kg) capacity guards
 * - Order pick reservations with automated expiration TTL
 */

export interface WarehouseFacilityRecord {
  id: string;
  tenantId: string;
  facilityCode: string;
  facilityName: string;
  address?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WarehouseAisleRecord {
  id: string;
  facilityId: string;
  aisleNumber: string;
  direction: 'NORTH_SOUTH' | 'EAST_WEST';
  createdAt: Date;
}

export interface WarehouseRackRecord {
  id: string;
  aisleId: string;
  rackNumber: string;
  createdAt: Date;
}

export interface WarehouseBinRecord {
  id: string;
  rackId: string;
  binCode: string;
  xCoord: number;
  yCoord: number;
  zCoord: number;
  maxWeightKg: number;
  maxVolumeM3: number;
  currentWeightKg: number;
  currentVolumeM3: number;
  isDamaged: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface InventoryReservationRecord {
  id: string;
  tenantId: string;
  binId: string;
  itemId: string;
  reservedQty: number;
  orderId: string;
  expiresAt: Date;
  status: 'ACTIVE' | 'PICKED' | 'EXPIRED';
  createdAt: Date;
  updatedAt: Date;
}
