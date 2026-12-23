/**
 * @fileoverview Pharmacy, Procurement & Radiology PACS Domain Service (Module 14)
 * @module apps/clinic/modules/pharmacy/pharmacy.service
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { RequestContext } from '../../../../common/context/request-context';
import { FileStorageService } from '../../../../modules/files/file-storage.service';
import { InventoryService } from '../../../../modules/inventory/inventory.service';
import { StockBalanceRecord, StockLedgerEntryRecord } from '../../../../modules/inventory/inventory.types';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { DiagnosticsPharmacyRepository } from '../../repositories/diagnostics-pharmacy.repository';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { forwardDicomToOrthanc, parseDicomPart10Metadata } from './dicom-parser.helper';
import { PharmacyOpsRepository } from './pharmacy-ops.repository';
import { RadiologyPacsRepository } from './radiology-pacs.repository';

@Injectable()
export class PharmacyService {
  private readonly logger = new Logger(PharmacyService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly inventoryService?: InventoryService,
    @Optional() private readonly diagRepo?: DiagnosticsPharmacyRepository,
    @Optional() private readonly opsRepo?: PharmacyOpsRepository,
    @Optional() private readonly radRepo?: RadiologyPacsRepository,
    @Optional() private readonly fileStorage?: FileStorageService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async receiveMedicationStock(
    tenantId: string,
    warehouseId: string,
    itemId: string,
    quantity: number,
    unitCost: number,
    batchNo?: string,
  ): Promise<StockLedgerEntryRecord | null> {
    if (!this.inventoryService) return null;
    this.logger.log(`[PharmacyService] Inward stock receipt: ${quantity} units of ${itemId}`);
    return this.inventoryService.postStockEntry(tenantId, {
      itemId,
      warehouseId,
      voucherType: 'RECEIPT',
      voucherNo: `GRN-${Date.now().toString().slice(-6)}`,
      actualQty: quantity,
      incomingRate: unitCost,
      batchNo,
    });
  }

  async getMedicationStock(tenantId: string, warehouseId: string, itemId: string): Promise<StockBalanceRecord | null> {
    if (!this.inventoryService) return null;
    return this.inventoryService.getStockBalance(tenantId, warehouseId, itemId);
  }

  async dispense(
    tenantId: string,
    prescriptionItemId: string,
    quantity: number,
    warehouseId?: string,
    voucherNo?: string,
  ): Promise<StockLedgerEntryRecord | null> {
    if (!this.inventoryService || !warehouseId) {
      return null;
    }
    return this.inventoryService.postStockEntry(tenantId, {
      itemId: prescriptionItemId,
      warehouseId,
      voucherType: 'ISSUE',
      voucherNo: voucherNo || `DISP-${Date.now().toString().slice(-6)}`,
      actualQty: -Math.abs(quantity),
    });
  }

  async dispenseClinicalStock(tenantId: string, prescriptionItemId: string, quantity: number) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.dispenseMedicine(tenantId, prescriptionItemId, quantity);
  }

  async getStock(tenantId: string) {
    if (this.diagRepo) return this.diagRepo.listPharmacyMedicines(tenantId);
    if (this.repository) return this.repository.listPharmacyStock(tenantId);
    return [];
  }

  async listMedicines(tenantId: string) {
    return this.getStock(tenantId);
  }

  async createMedicine(tenantId: string, dto: { name: string; code?: string; genericName?: string; dosageForm?: string; unitPrice: number; stock?: number; reorderLevel?: number; batchNumber?: string; expiryDate?: string }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.createMedicine(tenantId, dto);
  }

  async updateMedicine(tenantId: string, id: string, dto: { name?: string; genericName?: string; dosageForm?: string; unitPrice?: number; stock?: number; reorderLevel?: number; isActive?: boolean }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.updateMedicine(tenantId, id, dto);
  }

  async deleteMedicine(tenantId: string, id: string) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.deleteMedicine(tenantId, id);
  }

  async listSuppliers(tenantId: string) {
    return this.diagRepo ? this.diagRepo.listSuppliers(tenantId) : [];
  }

  async createSupplier(tenantId: string, dto: { name: string; category?: string; contactPerson?: string; email: string; phone: string; isActive?: boolean }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.createSupplier(tenantId, dto);
  }

  async updateSupplier(tenantId: string, id: string, dto: { name?: string; category?: string; contactPerson?: string; email?: string; phone?: string; isActive?: boolean }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.updateSupplier(tenantId, id, dto);
  }

  async deleteSupplier(tenantId: string, id: string) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.deleteSupplier(tenantId, id);
  }

  async listPurchaseOrders(tenantId: string) {
    return this.diagRepo ? this.diagRepo.listPurchaseOrders(tenantId) : [];
  }

  async createPurchaseOrder(tenantId: string, dto: { supplierId: string; deliveryLocation?: string; deliveryDeadline?: string; lines: Array<{ itemCode: string; itemName: string; qty: number; unitPrice: number }> }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.createPurchaseOrder(tenantId, dto);
  }

  async updatePurchaseOrderStatus(tenantId: string, id: string, status: string) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.updatePurchaseOrderStatus(tenantId, id, status);
  }

  async listTransfers(tenantId: string) {
    return this.diagRepo ? this.diagRepo.listStockTransfers(tenantId) : [];
  }

  async createTransfer(tenantId: string, dto: { sourceStoreId: string; targetStoreId: string; itemCode: string; batchNumber?: string; requestedQty: number }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.createTransfer(tenantId, dto);
  }

  async listExpiryAlerts(tenantId: string) {
    return this.diagRepo ? this.diagRepo.listExpiryAlerts(tenantId) : [];
  }

  async listAllPrescriptions(tenantId: string) {
    return this.opsRepo ? this.opsRepo.listAllPrescriptions(tenantId) : [];
  }

  async markPrescriptionDispensed(tenantId: string, prescriptionId: string) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.markPrescriptionDispensed(tenantId, prescriptionId);
  }

  async adjustStock(tenantId: string, dto: { itemId: string; quantity: number; adjustmentType?: 'add' | 'remove' | 'set'; reason?: string }) {
    if (!this.opsRepo) throw new NotFoundException('Pharmacy ops repository unavailable');
    return this.opsRepo.adjustStock(tenantId, dto);
  }

  async listRadiologyOrders(tenantId: string) {
    return this.diagRepo ? this.diagRepo.listRadiologyOrders(tenantId) : [];
  }

  async createRadiologyOrder(tenantId: string, dto: { patientId: string; orderingPhysicianId?: string; orderingPhysicianName?: string; modality: string; bodyPartExamined: string; clinicalHistory?: string; urgency?: string; procedureName?: string }) {
    if (!this.radRepo) throw new NotFoundException('Radiology repository unavailable');
    return this.radRepo.createOrder(tenantId, dto);
  }

  async updateRadiologyStatus(tenantId: string, orderId: string, status: string) {
    if (!this.radRepo) throw new NotFoundException('Radiology repository unavailable');
    return this.radRepo.updateStatus(tenantId, orderId, status);
  }

  async submitRadiologyReport(tenantId: string, orderId: string, report: { findings: string; impression: string; reportedBy?: string }) {
    if (!this.radRepo) throw new NotFoundException('Radiology repository unavailable');
    const updated = await this.radRepo.submitReport(tenantId, orderId, report);
    this.eventBus?.publish(
      'clinic.radiology_report.ready',
      {
        orderId,
        orderNumber: updated?.orderNumber || updated?.order_number || orderId,
        patientId: updated?.patientId || updated?.patient_id,
        practitionerId: updated?.orderingPhysicianId || updated?.ordering_physician_id,
      },
      tenantId,
    ).catch((err) => this.logger.warn(`[PharmacyService] Radiology event error: ${err.message}`));
    return updated;
  }

  async uploadRadiologyStudy(tenantId: string, orderId: string, file: { originalname: string; mimetype: string; buffer: Buffer }) {
    if (!this.radRepo || !this.fileStorage) throw new NotFoundException('Radiology PACS storage unavailable');
    await this.radRepo.findOrder(tenantId, orderId);

    const lower = file.originalname.toLowerCase();
    const effectiveMime = lower.endsWith('.dcm') ? 'application/dicom' : file.mimetype;
    const stored = await this.fileStorage.storeFile(
      file.originalname,
      effectiveMime,
      file.buffer,
      true,
    );

    const parsedMeta = parseDicomPart10Metadata(file.buffer);
    const orthancStudyId = parsedMeta.isDicomP10 ? await forwardDicomToOrthanc(file.buffer) : undefined;
    return this.radRepo.attachStudy(tenantId, orderId, stored.id, { ...parsedMeta, orthancStudyId });
  }

  async getRadiologyStudyFile(tenantId: string, orderId: string): Promise<{ buffer: Buffer; mimeType: string; filename: string }> {
    if (!this.radRepo || !this.fileStorage) throw new NotFoundException('Radiology PACS storage unavailable');
    const order = await this.radRepo.findOrder(tenantId, orderId);
    const fileId = order.study_file_id ? String(order.study_file_id) : '';
    if (!fileId) {
      throw new NotFoundException(`No DICOM or imaging study uploaded for order '${orderId}'`);
    }
    const { buffer, metadata } = await this.fileStorage.downloadFileContent(fileId, RequestContext.getUser());
    return { buffer, mimeType: metadata.mimeType, filename: metadata.originalName };
  }
}
