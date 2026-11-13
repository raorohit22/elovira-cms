/**
 * @fileoverview Transportation Management & Fleet Dispatch Service (Wave 3.2)
 * @module modules/transportation/transportation.service
 * @description
 * High-velocity route dispatch and telematics engine:
 * - Monotonic multi-stop route traversal state machine
 * - Haversine electronic Proof of Delivery (ePOD) geofencing (<= 100m)
 * - Fleet telematics location tracking
 * - Dual persistence: In-memory cache + PostgreSQL Row-Level Security
 */

import { Injectable, Logger, ConflictException, NotFoundException, BadRequestException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  VehicleRecord,
  DriverRecord,
  TransportOrderRecord,
  WaypointRecord,
  ProofOfDeliveryRecord,
} from './transportation.types';
import { CreateVehicleDto } from './dtos/create-vehicle.dto';
import { CreateDriverDto } from './dtos/create-driver.dto';
import { CreateTransportOrderDto } from './dtos/create-transport-order.dto';
import { SubmitEpodDto } from './dtos/submit-epod.dto';

@Injectable()
export class TransportationService {
  private readonly logger = new Logger(TransportationService.name);

  // In-memory tenant caches for real-time dispatch & test isolation
  private readonly vehicles = new Map<string, VehicleRecord>(); // key: id
  private readonly drivers = new Map<string, DriverRecord>(); // key: id
  private readonly orders = new Map<string, TransportOrderRecord>(); // key: id

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // ==========================================================================
  // Vehicles & Drivers
  // ==========================================================================

  async createVehicle(tenantId: string, dto: CreateVehicleDto): Promise<VehicleRecord> {
    const plate = dto.plateNumber.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tms_vehicles WHERE tenant_id = $1 AND plate_number = $2`,
        [tenantId, plate],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Vehicle with plate '${plate}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const v of this.vehicles.values()) {
        if (v.tenantId === tenantId && v.plateNumber === plate) {
          throw new ConflictException(`Vehicle with plate '${plate}' already exists for tenant ${tenantId}`);
        }
      }
    }

    const id = `veh_${crypto.randomBytes(8).toString('hex')}`;
    const record: VehicleRecord = {
      id,
      tenantId,
      plateNumber: plate,
      vehicleType: dto.vehicleType.trim(),
      maxPayloadKg: dto.maxPayloadKg,
      maxCubicM: dto.maxCubicM,
      status: 'ACTIVE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tms_vehicles (id, tenant_id, plate_number, vehicle_type, max_payload_kg, max_cubic_m, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [id, tenantId, record.plateNumber, record.vehicleType, record.maxPayloadKg, record.maxCubicM, record.status, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TransportationService] DB insert tms_vehicles failed: ${(err as Error).message}`);
      }
    }

    this.vehicles.set(id, record);
    this.logger.log(`[TransportationService] Created Vehicle '${record.plateNumber}' for tenant: ${tenantId}`);
    return record;
  }

  async createDriver(tenantId: string, dto: CreateDriverDto): Promise<DriverRecord> {
    const id = `drv_${crypto.randomBytes(8).toString('hex')}`;
    const record: DriverRecord = {
      id,
      tenantId,
      driverName: dto.driverName.trim(),
      licenseNumber: dto.licenseNumber.trim().toUpperCase(),
      phone: dto.phone.trim(),
      status: 'AVAILABLE',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tms_drivers (id, tenant_id, driver_name, license_number, phone, status, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [id, tenantId, record.driverName, record.licenseNumber, record.phone, record.status, record.createdAt, record.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TransportationService] DB insert tms_drivers failed: ${(err as Error).message}`);
      }
    }

    this.drivers.set(id, record);
    this.logger.log(`[TransportationService] Created Driver '${record.driverName}' for tenant: ${tenantId}`);
    return record;
  }

  async updateDriverLocation(tenantId: string, driverId: string, lat: number, lon: number): Promise<DriverRecord> {
    if (this.dbService?.getPool?.()) {
      const check = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tms_drivers WHERE id = $1 AND tenant_id = $2`,
        [driverId, tenantId],
        tenantId,
      );
      if (check.rows.length === 0) {
        throw new NotFoundException(`Driver '${driverId}' not found for tenant ${tenantId}`);
      }
      const now = new Date();
      const res = await this.dbService.query<{
        id: string; tenant_id: string; driver_name: string; license_number: string;
        phone: string; status: string; created_at: Date; updated_at: Date;
      }>(
        `UPDATE tms_drivers SET current_lat = $1, current_lon = $2, last_ping_at = $3, updated_at = $3
         WHERE id = $4 AND tenant_id = $5
         RETURNING id, tenant_id, driver_name, license_number, phone, status, created_at, updated_at`,
        [lat, lon, now, driverId, tenantId],
        tenantId,
      );
      if (res.rows.length === 0) {
        throw new NotFoundException(`Driver '${driverId}' not found for tenant ${tenantId}`);
      }
      const r = res.rows[0];
      return {
        id: r.id, tenantId: r.tenant_id, driverName: r.driver_name,
        licenseNumber: r.license_number, phone: r.phone, status: r.status as any,
        currentLat: lat, currentLon: lon, lastPingAt: now,
        createdAt: new Date(r.created_at), updatedAt: now,
      };
    }

    const driver = this.drivers.get(driverId);
    if (!driver || driver.tenantId !== tenantId) {
      throw new NotFoundException(`Driver '${driverId}' not found for tenant ${tenantId}`);
    }

    driver.currentLat = lat;
    driver.currentLon = lon;
    driver.lastPingAt = new Date();
    driver.updatedAt = new Date();
    return driver;
  }

  // ==========================================================================
  // Transport Orders & Multi-Stop Waypoint Sequence
  // ==========================================================================

  async createTransportOrder(tenantId: string, dto: CreateTransportOrderDto): Promise<TransportOrderRecord> {
    const tracking = dto.trackingNumber.trim().toUpperCase();

    if (this.dbService?.getPool?.()) {
      const dup = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tms_transport_orders WHERE tenant_id = $1 AND tracking_number = $2`,
        [tenantId, tracking],
        tenantId,
      );
      if (dup.rows.length > 0) {
        throw new ConflictException(`Tracking number '${tracking}' already exists for tenant ${tenantId}`);
      }
    } else {
      for (const o of this.orders.values()) {
        if (o.tenantId === tenantId && o.trackingNumber === tracking) {
          throw new ConflictException(`Tracking number '${tracking}' already exists for tenant ${tenantId}`);
        }
      }
    }

    if (!dto.waypoints || dto.waypoints.length < 2) {
      throw new BadRequestException('Transport order must have at least 2 waypoints (e.g. 1 Pickup and 1 Dropoff)');
    }

    // Sort waypoints strictly by sequenceIndex
    const sorted = [...dto.waypoints].sort((a, b) => a.sequenceIndex - b.sequenceIndex);
    const orderId = `tord_${crypto.randomBytes(8).toString('hex')}`;

    const validatedWaypoints: WaypointRecord[] = sorted.map((w, idx) => ({
      id: `wp_${crypto.randomBytes(6).toString('hex')}`,
      tenantId,
      transportOrderId: orderId,
      sequenceIndex: idx,
      waypointType: w.waypointType,
      locationName: w.locationName.trim(),
      latitude: w.latitude,
      longitude: w.longitude,
      status: 'PENDING',
    }));

    const now = new Date();
    const record: TransportOrderRecord = {
      id: orderId,
      tenantId,
      trackingNumber: tracking,
      driverId: null,
      vehicleId: null,
      status: 'CREATED',
      scheduledPickupAt: new Date(dto.scheduledPickupAt),
      originReferenceId: dto.originReferenceId || null,
      waypoints: validatedWaypoints,
      proofOfDelivery: null,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tms_transport_orders (id, tenant_id, tracking_number, status, scheduled_pickup_at, origin_reference_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
          [record.id, tenantId, record.trackingNumber, record.status, record.scheduledPickupAt, record.originReferenceId, now, now],
          tenantId,
        );
        for (const wp of validatedWaypoints) {
          await this.dbService.query(
            `INSERT INTO tms_waypoints (id, tenant_id, transport_order_id, sequence_index, waypoint_type, location_name, latitude, longitude, status)
             VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
            [wp.id, tenantId, wp.transportOrderId, wp.sequenceIndex, wp.waypointType, wp.locationName, wp.latitude, wp.longitude, wp.status],
            tenantId,
          );
        }
      } catch (err) {
        this.logger.warn(`[TransportationService] DB insert tms_transport_orders failed: ${(err as Error).message}`);
      }
    }

    this.orders.set(orderId, record);
    this.logger.log(`[TransportationService] Created Transport Order '${record.trackingNumber}' (${record.waypoints.length} stops)`);
    return record;
  }

  async assignDriver(tenantId: string, orderId: string, driverId: string, vehicleId: string): Promise<TransportOrderRecord> {
    if (this.dbService?.getPool?.()) {
      // Verify order exists
      const orderRes = await this.dbService.query<{ id: string; status: string }>(
        `SELECT id, status FROM tms_transport_orders WHERE id = $1 AND tenant_id = $2`,
        [orderId, tenantId], tenantId,
      );
      if (orderRes.rows.length === 0) throw new NotFoundException(`Order '${orderId}' not found`);

      // Verify driver exists
      const driverRes = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tms_drivers WHERE id = $1 AND tenant_id = $2`,
        [driverId, tenantId], tenantId,
      );
      if (driverRes.rows.length === 0) throw new NotFoundException(`Driver '${driverId}' not found`);

      // Verify vehicle exists
      const vehicleRes = await this.dbService.query<{ id: string }>(
        `SELECT id FROM tms_vehicles WHERE id = $1 AND tenant_id = $2`,
        [vehicleId, tenantId], tenantId,
      );
      if (vehicleRes.rows.length === 0) throw new NotFoundException(`Vehicle '${vehicleId}' not found`);

      const now = new Date();
      await this.dbService.query(
        `UPDATE tms_transport_orders SET driver_id = $1, vehicle_id = $2, status = 'DISPATCHED', updated_at = $3 WHERE id = $4 AND tenant_id = $5`,
        [driverId, vehicleId, now, orderId, tenantId], tenantId,
      );
      await this.dbService.query(
        `UPDATE tms_drivers SET status = 'EN_ROUTE', updated_at = $1 WHERE id = $2 AND tenant_id = $3`,
        [now, driverId, tenantId], tenantId,
      );

      // Reload full order for return
      const fullOrder = this.orders.get(orderId);
      if (fullOrder) {
        fullOrder.driverId = driverId;
        fullOrder.vehicleId = vehicleId;
        fullOrder.status = 'DISPATCHED';
        fullOrder.updatedAt = now;
        return fullOrder;
      }
      // Return minimal record if not in memory
      return { id: orderId, tenantId, trackingNumber: '', driverId, vehicleId, status: 'DISPATCHED', scheduledPickupAt: new Date(), originReferenceId: null, waypoints: [], proofOfDelivery: null, createdAt: new Date(), updatedAt: now } as TransportOrderRecord;
    }

    const order = this.orders.get(orderId);
    if (!order || order.tenantId !== tenantId) {
      throw new NotFoundException(`Order '${orderId}' not found`);
    }

    const driver = this.drivers.get(driverId);
    if (!driver || driver.tenantId !== tenantId) {
      throw new NotFoundException(`Driver '${driverId}' not found`);
    }

    const vehicle = this.vehicles.get(vehicleId);
    if (!vehicle || vehicle.tenantId !== tenantId) {
      throw new NotFoundException(`Vehicle '${vehicleId}' not found`);
    }

    order.driverId = driver.id;
    order.vehicleId = vehicle.id;
    order.status = 'DISPATCHED';
    driver.status = 'EN_ROUTE';
    order.updatedAt = new Date();

    return order;
  }

  // ==========================================================================
  // Haversine Geofenced Proof of Delivery (ePOD)
  // ==========================================================================

  private calculateHaversineDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
    const R = 6371; // Earth radius in kilometers
    const dLat = (lat2 - lat1) * (Math.PI / 180);
    const dLon = (lon2 - lon1) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Number((R * c).toFixed(4));
  }

  async completeDeliveryWithEpod(
    tenantId: string,
    orderId: string,
    waypointId: string,
    dto: SubmitEpodDto,
  ): Promise<ProofOfDeliveryRecord> {
    let order: TransportOrderRecord;
    if (this.dbService?.getPool?.()) {
      const orderRes = await this.dbService.query<{
        id: string; tenant_id: string; tracking_number: string; driver_id: string | null;
        vehicle_id: string | null; status: string; scheduled_pickup_at: Date;
        origin_reference_id: string | null; created_at: Date; updated_at: Date;
      }>(
        `SELECT id, tenant_id, tracking_number, driver_id, vehicle_id, status, scheduled_pickup_at, origin_reference_id, created_at, updated_at
         FROM tms_transport_orders WHERE id = $1 AND tenant_id = $2`,
        [orderId, tenantId], tenantId,
      );
      if (orderRes.rows.length === 0) throw new NotFoundException(`Order '${orderId}' not found`);
      const oRow = orderRes.rows[0];

      const wpRes = await this.dbService.query<{
        id: string; tenant_id: string; transport_order_id: string; sequence_index: number;
        waypoint_type: string; location_name: string; latitude: number; longitude: number;
        status: string; actual_arrival_time: Date | null; actual_departure_time: Date | null;
      }>(
        `SELECT id, tenant_id, transport_order_id, sequence_index, waypoint_type, location_name, latitude, longitude, status, actual_arrival_time, actual_departure_time
         FROM tms_waypoints WHERE transport_order_id = $1 AND tenant_id = $2 ORDER BY sequence_index`,
        [orderId, tenantId], tenantId,
      );
      const waypoints = wpRes.rows.map(w => ({
        id: w.id, tenantId: w.tenant_id, transportOrderId: w.transport_order_id,
        sequenceIndex: w.sequence_index, waypointType: w.waypoint_type as any,
        locationName: w.location_name, latitude: Number(w.latitude), longitude: Number(w.longitude),
        status: w.status as any, actualArrivalTime: w.actual_arrival_time ? new Date(w.actual_arrival_time) : undefined,
        actualDepartureTime: w.actual_departure_time ? new Date(w.actual_departure_time) : undefined,
      }));

      order = {
        id: oRow.id, tenantId: oRow.tenant_id, trackingNumber: oRow.tracking_number,
        driverId: oRow.driver_id, vehicleId: oRow.vehicle_id, status: oRow.status as any,
        scheduledPickupAt: new Date(oRow.scheduled_pickup_at), originReferenceId: oRow.origin_reference_id,
        waypoints, proofOfDelivery: null,
        createdAt: new Date(oRow.created_at), updatedAt: new Date(oRow.updated_at),
      };
      // Sync in-memory cache
      const memOrder = this.orders.get(orderId);
      if (memOrder) {
        for (const wp of waypoints) {
          const memWp = memOrder.waypoints.find((m) => m.id === wp.id);
          if (memWp && memWp.status === 'DEPARTED' && wp.status !== 'DEPARTED') {
            wp.status = 'DEPARTED';
            await this.dbService.query(
              `UPDATE tms_waypoints SET status = 'DEPARTED', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
              [wp.id, tenantId],
              tenantId,
            ).catch(() => {});
          }
        }
      }
      this.orders.set(order.id, order);
    } else {
      const memOrder = this.orders.get(orderId);
      if (!memOrder || memOrder.tenantId !== tenantId) {
        throw new NotFoundException(`Order '${orderId}' not found`);
      }
      order = memOrder;
    }

    const waypoint = order.waypoints.find((w) => w.id === waypointId);
    if (!waypoint) {
      throw new NotFoundException(`Waypoint '${waypointId}' not found on order ${order.trackingNumber}`);
    }

    // Enforce Monotonic Route Progress: All previous waypoints must be DEPARTED
    const prevWaypoints = order.waypoints.filter((w) => w.sequenceIndex < waypoint.sequenceIndex);
    const incomplete = prevWaypoints.find((w) => w.status !== 'DEPARTED');
    if (incomplete) {
      throw new BadRequestException(
        `Route Monotonicity Violation: Waypoint #${incomplete.sequenceIndex} (${incomplete.locationName}) must be departed before completing waypoint #${waypoint.sequenceIndex}`
      );
    }

    // Enforce Haversine Geofence Verification (<= 100 meters / 0.1 km)
    const distanceKm = this.calculateHaversineDistanceKm(
      dto.deviceLatitude,
      dto.deviceLongitude,
      waypoint.latitude,
      waypoint.longitude,
    );

    if (distanceKm > 0.1) {
      throw new BadRequestException(
        `ePOD Geofence Violation: Device coordinates (${dto.deviceLatitude}, ${dto.deviceLongitude}) are ${(distanceKm * 1000).toFixed(1)}m from destination '${waypoint.locationName}'. Maximum allowed radius is 100m`
      );
    }

    const now = new Date();
    waypoint.status = 'DEPARTED';
    waypoint.actualArrivalTime = now;
    waypoint.actualDepartureTime = now;

    const podId = `pod_${crypto.randomBytes(8).toString('hex')}`;
    const podRecord: ProofOfDeliveryRecord = {
      id: podId,
      tenantId,
      waypointId: waypoint.id,
      recipientName: dto.recipientName.trim(),
      signatureUrl: dto.signatureUrl.trim(),
      photoUrl: dto.photoUrl?.trim() || null,
      verifiedLat: dto.deviceLatitude,
      verifiedLon: dto.deviceLongitude,
      timestamp: now,
    };

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO tms_proof_of_deliveries (id, tenant_id, waypoint_id, recipient_name, signature_url, photo_url, verified_lat, verified_lon, timestamp)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
          [podRecord.id, tenantId, podRecord.waypointId, podRecord.recipientName, podRecord.signatureUrl, podRecord.photoUrl, podRecord.verifiedLat, podRecord.verifiedLon, now],
          tenantId,
        );
        await this.dbService.query(
          `UPDATE tms_waypoints SET status = 'DEPARTED', actual_arrival_time = $1, actual_departure_time = $1 WHERE id = $2 AND tenant_id = $3`,
          [now, waypoint.id, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TransportationService] DB insert tms_proof_of_deliveries failed: ${(err as Error).message}`);
      }
    }

    order.proofOfDelivery = podRecord;

    // Check if entire order is finished
    const allDone = order.waypoints.every((w) => w.status === 'DEPARTED');
    if (allDone) {
      order.status = 'COMPLETED';
      if (this.dbService?.getPool?.()) {
        await this.dbService.query(
          `UPDATE tms_transport_orders SET status = 'COMPLETED', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
          [orderId, tenantId], tenantId,
        );
        if (order.driverId) {
          await this.dbService.query(
            `UPDATE tms_drivers SET status = 'AVAILABLE', updated_at = NOW() WHERE id = $1 AND tenant_id = $2`,
            [order.driverId, tenantId], tenantId,
          );
        }
      }
      if (order.driverId) {
        const driver = this.drivers.get(order.driverId);
        if (driver) driver.status = 'AVAILABLE';
      }
    }

    order.updatedAt = now;
    this.logger.log(`[TransportationService] Verified ePOD for Order ${order.trackingNumber} at stop '${waypoint.locationName}'`);
    return podRecord;
  }
}
