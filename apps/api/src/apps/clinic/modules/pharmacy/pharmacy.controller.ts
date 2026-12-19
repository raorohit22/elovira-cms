/**
 * @fileoverview Pharmacy, Procurement CRUD & Radiology RIS/PACS Multipart Controllers (Module 14)
 * @module apps/clinic/modules/pharmacy/pharmacy.controller
 */

import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { memoryStorage } from 'multer';
import { RequestContext } from '../../../../common/context/request-context';
import { buildContentDisposition } from '../../../../modules/documents/engine/content-disposition.helper';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PharmacyService } from './pharmacy.service';

@ApiTags('Clinic: 14. Pharmacy & Medication Stock')
@ApiBearerAuth()
@Controller(['clinic/pharmacy', 'pharmacy'])
export class PharmacyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get(['stock', 'medicines'])
  @RequirePermissions('clinic:pharmacy:read')
  async getStock() {
    return this.pharmacyService.getStock(RequestContext.getTenantId() || 'system');
  }

  @Post(['medicines', 'stock'])
  @RequirePermissions('clinic:pharmacy:write')
  @ApiOperation({ summary: 'Add a medication item and optional opening batch' })
  async createMedicine(
    @Body() body: { name: string; code?: string; genericName?: string; dosageForm?: string; unitPrice: number; stock?: number; reorderLevel?: number; batchNumber?: string; expiryDate?: string },
  ) {
    return this.pharmacyService.createMedicine(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('medicines/:id')
  @RequirePermissions('clinic:pharmacy:write')
  @ApiOperation({ summary: 'Update medication pricing, reorder threshold, or stock' })
  async updateMedicine(
    @Param('id') id: string,
    @Body() body: { name?: string; genericName?: string; dosageForm?: string; unitPrice?: number; stock?: number; reorderLevel?: number; isActive?: boolean },
  ) {
    return this.pharmacyService.updateMedicine(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('medicines/:id')
  @RequirePermissions('clinic:pharmacy:write')
  @ApiOperation({ summary: 'Deactivate a pharmacy medication record' })
  async deleteMedicine(@Param('id') id: string) {
    return this.pharmacyService.deleteMedicine(RequestContext.getTenantId() || 'system', id);
  }

  @Get('suppliers')
  @RequirePermissions('clinic:pharmacy:read')
  async listSuppliers() {
    return this.pharmacyService.listSuppliers(RequestContext.getTenantId() || 'system');
  }

  @Post('suppliers')
  @RequirePermissions('clinic:pharmacy:write')
  async createSupplier(@Body() body: { name: string; category?: string; contactPerson?: string; email: string; phone: string; isActive?: boolean }) {
    return this.pharmacyService.createSupplier(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('suppliers/:id')
  @RequirePermissions('clinic:pharmacy:write')
  async updateSupplier(@Param('id') id: string, @Body() body: { name?: string; category?: string; contactPerson?: string; email?: string; phone?: string; isActive?: boolean }) {
    return this.pharmacyService.updateSupplier(RequestContext.getTenantId() || 'system', id, body);
  }

  @Delete('suppliers/:id')
  @RequirePermissions('clinic:pharmacy:write')
  async deleteSupplier(@Param('id') id: string) {
    return this.pharmacyService.deleteSupplier(RequestContext.getTenantId() || 'system', id);
  }

  @Get('purchase-orders')
  @RequirePermissions('clinic:pharmacy:read')
  async listPurchaseOrders() {
    return this.pharmacyService.listPurchaseOrders(RequestContext.getTenantId() || 'system');
  }

  @Post('purchase-orders')
  @RequirePermissions('clinic:pharmacy:write')
  async createPurchaseOrder(@Body() body: { supplierId: string; deliveryLocation?: string; deliveryDeadline?: string; lines: Array<{ itemCode: string; itemName: string; qty: number; unitPrice: number }> }) {
    return this.pharmacyService.createPurchaseOrder(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('purchase-orders/:id/status')
  @RequirePermissions('clinic:pharmacy:write')
  async updatePurchaseOrderStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.pharmacyService.updatePurchaseOrderStatus(RequestContext.getTenantId() || 'system', id, body.status);
  }

  @Get('transfers')
  @RequirePermissions('clinic:pharmacy:read')
  async listTransfers() {
    return this.pharmacyService.listTransfers(RequestContext.getTenantId() || 'system');
  }

  @Post('transfers')
  @RequirePermissions('clinic:pharmacy:write')
  async createTransfer(@Body() body: { sourceStoreId: string; targetStoreId: string; itemCode: string; batchNumber?: string; requestedQty: number }) {
    return this.pharmacyService.createTransfer(RequestContext.getTenantId() || 'system', body);
  }

  @Get('expiry-alerts')
  @RequirePermissions('clinic:pharmacy:read')
  async listExpiryAlerts() {
    return this.pharmacyService.listExpiryAlerts(RequestContext.getTenantId() || 'system');
  }

  @Get('prescriptions')
  @RequirePermissions('clinic:pharmacy:read')
  @ApiOperation({ summary: 'List pharmacy prescription queue across all patients' })
  async listPrescriptions() {
    return this.pharmacyService.listAllPrescriptions(RequestContext.getTenantId() || 'system');
  }

  @Post('prescriptions/:id/dispense')
  @RequirePermissions('clinic:pharmacy:write')
  @ApiOperation({ summary: 'Mark a patient prescription as dispensed and deduct stock' })
  async dispenseRx(@Param('id') id: string) {
    return this.pharmacyService.markPrescriptionDispensed(RequestContext.getTenantId() || 'system', id);
  }

  @Post('stock/adjust')
  @RequirePermissions('clinic:pharmacy:write')
  @ApiOperation({ summary: 'Adjust pharmacy medication stock quantity' })
  async adjustStock(@Body() body: { itemId: string; quantity: number; adjustmentType?: 'add' | 'remove' | 'set'; reason?: string }) {
    return this.pharmacyService.adjustStock(RequestContext.getTenantId() || 'system', body);
  }

  @Post('dispense')
  @RequirePermissions('clinic:pharmacy:write')
  @ApiOperation({ summary: 'Dispense medication stock enforcing non-negative inventory balances' })
  async dispense(@Body() body: { prescriptionItemId: string; quantity: number }) {
    return this.pharmacyService.dispenseClinicalStock(RequestContext.getTenantId() || 'system', body.prescriptionItemId, body.quantity);
  }
}

@ApiTags('Clinic: Radiology & Diagnostic Imaging (RIS & PACS)')
@ApiBearerAuth()
@Controller(['clinic/radiology', 'clinic/imaging', 'radiology', 'imaging'])
export class RadiologyController {
  constructor(private readonly pharmacyService: PharmacyService) {}

  @Get(['orders', 'studies'])
  @RequirePermissions('clinic:radiology:read')
  async listRadiologyOrders() {
    return this.pharmacyService.listRadiologyOrders(RequestContext.getTenantId() || 'system');
  }

  @Post('orders')
  @RequirePermissions('clinic:radiology:write')
  @ApiOperation({ summary: 'Create a radiology imaging order (X-Ray / MRI / CT / Ultrasound)' })
  async createOrder(
    @Body() body: { patientId: string; orderingPhysicianId?: string; orderingPhysicianName?: string; modality: string; bodyPartExamined: string; clinicalHistory?: string; urgency?: string; procedureName?: string },
  ) {
    return this.pharmacyService.createRadiologyOrder(RequestContext.getTenantId() || 'system', body);
  }

  @Patch('orders/:id/status')
  @RequirePermissions('clinic:radiology:write')
  async updateStatus(@Param('id') id: string, @Body() body: { status: string }) {
    return this.pharmacyService.updateRadiologyStatus(RequestContext.getTenantId() || 'system', id, body.status);
  }

  @Post('orders/:id/report')
  @RequirePermissions('clinic:radiology:write')
  @ApiOperation({ summary: 'Submit radiologist interpretation findings and finalize study' })
  async submitReport(@Param('id') id: string, @Body() body: { findings: string; impression: string; reportedBy?: string }) {
    return this.pharmacyService.submitRadiologyReport(RequestContext.getTenantId() || 'system', id, body);
  }

  @Post('orders/:id/study')
  @RequirePermissions('clinic:radiology:write')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(FileInterceptor('file', { storage: memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } }))
  @ApiOperation({ summary: 'Upload DICOM (.dcm) or radiology image file with encryption and PACS tag indexing' })
  async uploadStudy(
    @Param('id') id: string,
    @UploadedFile() file: { originalname: string; mimetype: string; buffer: Buffer } | undefined,
  ) {
    if (!file || !file.buffer) {
      throw new BadRequestException('Imaging study file is required in multipart field "file"');
    }
    return this.pharmacyService.uploadRadiologyStudy(RequestContext.getTenantId() || 'system', id, file);
  }

  @Get('orders/:id/image')
  @RequirePermissions('clinic:radiology:read')
  @ApiOperation({ summary: 'Stream decrypted DICOM or imaging study asset for viewer canvas' })
  async getStudyImage(@Param('id') id: string, @Res() res: Response) {
    const file = await this.pharmacyService.getRadiologyStudyFile(RequestContext.getTenantId() || 'system', id);
    res.setHeader('Content-Type', file.mimeType);
    res.setHeader('Content-Disposition', buildContentDisposition('inline', file.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(file.buffer);
  }
}
