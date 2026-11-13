/**
 * @fileoverview Domain Types & Interfaces for Transportation & Fleet Dispatch (Wave 3.2)
 * @module modules/transportation/transportation.types
 * @description
 * Defines vehicle telematics, driver status machines, multi-stop route waypoints,
 * electronic Proof of Delivery (ePOD), and Haversine geofence verification inspired by Fleetbase FleetOps.
 */

export type VehicleStatus = 'ACTIVE' | 'MAINTENANCE' | 'RETIRED';
export type DriverStatus = 'OFFLINE' | 'AVAILABLE' | 'EN_ROUTE' | 'OFF_DUTY';
export type TransportOrderStatus = 'CREATED' | 'DISPATCHED' | 'IN_TRANSIT' | 'COMPLETED' | 'CANCELLED';
export type WaypointType = 'PICKUP' | 'DROPOFF' | 'CHECKPOINT';
export type WaypointStatus = 'PENDING' | 'ARRIVED' | 'DEPARTED';

export interface VehicleRecord {
  id: string;
  tenantId: string;
  plateNumber: string;
  vehicleType: string;
  maxPayloadKg: number;
  maxCubicM: number;
  status: VehicleStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface DriverRecord {
  id: string;
  tenantId: string;
  driverName: string;
  licenseNumber: string;
  phone: string;
  status: DriverStatus;
  currentLat?: number | null;
  currentLon?: number | null;
  lastPingAt?: Date | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface WaypointRecord {
  id: string;
  tenantId?: string;
  transportOrderId: string;
  sequenceIndex: number;
  waypointType: WaypointType;
  locationName: string;
  latitude: number;
  longitude: number;
  status: WaypointStatus;
  actualArrivalTime?: Date | null;
  actualDepartureTime?: Date | null;
}

export interface ProofOfDeliveryRecord {
  id: string;
  tenantId?: string;
  waypointId: string;
  recipientName: string;
  signatureUrl: string;
  photoUrl?: string | null;
  verifiedLat: number;
  verifiedLon: number;
  timestamp: Date;
}

export interface TransportOrderRecord {
  id: string;
  tenantId: string;
  trackingNumber: string;
  driverId?: string | null;
  vehicleId?: string | null;
  status: TransportOrderStatus;
  scheduledPickupAt: Date;
  originReferenceId?: string | null;
  waypoints: WaypointRecord[];
  proofOfDelivery?: ProofOfDeliveryRecord | null;
  createdAt: Date;
  updatedAt: Date;
}
