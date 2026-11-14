/**
 * @fileoverview Pharmacy & Radiology Diagnostic Controllers (Module 14)
 * @module apps/clinic/modules/14-pharmacy/pharmacy.controller
 * @description
 * High-performance enterprise endpoints for pharmacy inventory, procurement, and radiology studies:
 * - Current medication stock and batch lots
 * - Accredited healthcare suppliers and vendor metrics
 * - Procurement purchase orders with line-item detail
 * - Inter-facility stock transfers and location tracking
 * - Expiry alerts with day intervals
 * - Radiology & imaging orders with DICOM study metadata
 *
 * @enterprise-standard NestJS OpenAPI / Enterprise REST Standard
 */

import { Controller, Get, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PharmacyService } from './pharmacy.service';

@ApiTags('Clinic: 14. Pharmacy & Medication Stock')
@ApiBearerAuth()
@Controller(['clinic/pharmacy', 'pharmacy'])
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get(['stock', 'medicines'])
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Get current pharmacy stock balances and batches' })
  async getStock() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.getStock(tenantId);
  }

  @Get('suppliers')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List healthcare suppliers and performance metrics' })
  async listSuppliers() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.listSuppliers(tenantId);
  }

  @Get('purchase-orders')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List pharmacy procurement purchase orders' })
  async listPurchaseOrders() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.listPurchaseOrders(tenantId);
  }

  @Get('transfers')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List inter-facility pharmacy stock transfers' })
  async listTransfers() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.listTransfers(tenantId);
  }

  @Get('expiry-alerts')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List medication batch expiry alerts' })
  async listExpiryAlerts() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.listExpiryAlerts(tenantId);
  }

  @Post('dispense')
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Dispense medication for a prescription line item' })
  async dispense(@Body() body: { prescriptionItemId: string; quantity: number }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.pharmacyService.dispense(tenantId, body.prescriptionItemId, body.quantity) };
  }
}

@ApiTags('Clinic: Radiology & Diagnostic Imaging')
@ApiBearerAuth()
@Controller(['clinic/radiology', 'clinic/imaging', 'radiology', 'imaging'])
export class RadiologyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get(['orders', 'studies'])
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List diagnostic radiology imaging orders and study reports' })
  async listRadiologyOrders() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.pharmacyService.listRadiologyOrders(tenantId);
  }
}
