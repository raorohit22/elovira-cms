import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { LabTestCatalogRepository, UpsertLabTestDto } from './lab-test-catalog.repository';
import { LabOrderRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { AuditService } from '../../../../modules/audit/audit.service';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { CreateLabOrderDto, EnterLabResultDto } from '../../dtos/clinic.dtos';

@Injectable()
export class LaboratoryService {
  private readonly logger = new Logger(LaboratoryService.name);
  private readonly memoryLabOrders = new Map<string, LabOrderRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly numberingService?: NumberingService,
    @Optional() private readonly auditService?: AuditService,
    @Optional() private readonly coreDocuments?: CoreDocumentsService,
    @Optional() private readonly eventBus?: EventBusService,
    @Optional() private readonly labCatalogRepo?: LabTestCatalogRepository,
  ) {}

  async createLabOrder(tenantId: string, encounterId: string, dto: CreateLabOrderDto): Promise<LabOrderRecord> {
    let patientId = 'patient_unknown';
    let practitionerId = 'practitioner_unknown';

    if (this.repository) {
      const enc = await this.repository.findEncounterById(tenantId, encounterId);
      if (enc) {
        patientId = enc.patientId;
        practitionerId = enc.practitionerId;
      }
    } else if (this.memory) {
      const enc = this.memory.encounters.get(encounterId);
      if (enc) {
        patientId = enc.patientId;
        practitionerId = enc.practitionerId;
      }
    }

    let testId = dto.testId;
    if (this.repository) {
      testId = await this.repository.ensureLabTest(tenantId, dto.testId);
    }

    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
    const ordNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'LAB')
      : `LAB-${Date.now().toString().slice(-6)}`;
    const id = `labo_${crypto.randomBytes(8).toString('hex')}`;

    const record: LabOrderRecord = {
      id,
      tenantId,
      orderNumber: ordNum,
      encounterId,
      patientId,
      testId,
      status: 'ORDERED',
      practitionerId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createLabOrder(record);
    } else {
      (this.memory ? this.memory.labOrders : this.memoryLabOrders).set(id, record);
    }

    this.eventBus?.publish(
      'clinic.lab_order.created',
      {
        orderId: record.id,
        orderNumber: record.orderNumber,
        patientId: record.patientId,
        practitionerId: record.practitionerId,
      },
      tenantId,
    ).catch((err) => this.logger.warn(`[LaboratoryService] EventBus publish failed: ${err.message}`));

    this.logger.log(`[LaboratoryService] Created lab order ${record.orderNumber}`);
    return record;
  }

  async enterLabResult(tenantId: string, id: string, dto: EnterLabResultDto): Promise<boolean> {
    const isCritical = ['CRITICAL', 'PANIC', 'CRITICAL_HIGH', 'CRITICAL_LOW'].includes(
      String(dto.resultInterpretation || '').toUpperCase(),
    );
    if (this.repository) {
      const res = await this.repository.enterLabResult(tenantId, id, dto.resultValue, dto.resultNumeric, dto.resultInterpretation, dto.resultNotes);
      if (this.auditService) {
        await this.auditService.log({
          actorId: 'technician_system',
          action: 'clinic.lab_result.entered',
          resource: 'lab_order',
          resourceId: id,
          explicitTenantId: tenantId,
          details: { resultValue: dto.resultValue, resultNumeric: dto.resultNumeric, interpretation: dto.resultInterpretation },
        });
      }
      if (res && isCritical) {
        const order = await this.resolveLabOrder(tenantId, id);
        this.eventBus?.publish(
          'clinic.lab_result.available',
          {
            orderId: id,
            orderNumber: order?.orderNumber,
            patientId: order?.patientId,
            practitionerId: order?.practitionerId,
            isCritical: true,
          },
          tenantId,
        ).catch(() => undefined);
      }
      return res;
    }
    const order = (this.memory ? this.memory.labOrders : this.memoryLabOrders).get(id);
    if (order && order.tenantId === tenantId) {
      order.status = 'RESULT_ENTERED';
      if (this.auditService) {
        this.auditService.log({
          actorId: 'technician_system',
          action: 'clinic.lab_result.entered',
          resource: 'lab_order',
          resourceId: id,
          explicitTenantId: tenantId,
          details: { resultValue: dto.resultValue, resultNumeric: dto.resultNumeric, interpretation: dto.resultInterpretation },
        });
      }
      order.resultValue = dto.resultValue;
      order.resultNumeric = dto.resultNumeric;
      order.resultInterpretation = dto.resultInterpretation;
      order.resultNotes = dto.resultNotes;
      order.updatedAt = new Date();
      if (isCritical) {
        this.eventBus?.publish(
          'clinic.lab_result.available',
          {
            orderId: id,
            orderNumber: order.orderNumber,
            patientId: order.patientId,
            practitionerId: order.practitionerId,
            isCritical: true,
          },
          tenantId,
        ).catch(() => undefined);
      }
      return true;
    }
    return false;
  }

  async verifyLabResult(tenantId: string, id: string, reviewer: string): Promise<boolean> {
    if (this.repository) {
      const res = await this.repository.verifyLabOrder(tenantId, id, reviewer);
      if (this.auditService) {
        await this.auditService.log({
          actorId: reviewer,
          action: 'clinic.lab_order.verified',
          resource: 'lab_order',
          resourceId: id,
          explicitTenantId: tenantId,
          beforeState: { status: 'RESULT_ENTERED' },
          afterState: { status: 'VERIFIED', verifiedBy: reviewer },
        });
      }
      if (res) {
        const order = await this.resolveLabOrder(tenantId, id);
        const isCritical = ['CRITICAL', 'PANIC', 'CRITICAL_HIGH', 'CRITICAL_LOW'].includes(
          String(order?.resultInterpretation || '').toUpperCase(),
        );
        this.eventBus?.publish(
          'clinic.lab_result.available',
          {
            orderId: id,
            orderNumber: order?.orderNumber,
            patientId: order?.patientId,
            practitionerId: order?.practitionerId,
            isCritical,
            verified: true,
          },
          tenantId,
        ).catch(() => undefined);
      }
      return res;
    }
    const order = (this.memory ? this.memory.labOrders : this.memoryLabOrders).get(id);
    if (order && order.tenantId === tenantId) {
      order.status = 'VERIFIED';
      if (this.auditService) {
        this.auditService.log({
          actorId: reviewer,
          action: 'clinic.lab_order.verified',
          resource: 'lab_order',
          resourceId: id,
          explicitTenantId: tenantId,
          beforeState: { status: 'RESULT_ENTERED' },
          afterState: { status: 'VERIFIED', verifiedBy: reviewer },
        });
      }
      order.verifiedBy = reviewer;
      order.verifiedAt = new Date();
      order.updatedAt = new Date();
      const isCritical = ['CRITICAL', 'PANIC', 'CRITICAL_HIGH', 'CRITICAL_LOW'].includes(
        String(order.resultInterpretation || '').toUpperCase(),
      );
      this.eventBus?.publish(
        'clinic.lab_result.available',
        {
          orderId: id,
          orderNumber: order.orderNumber,
          patientId: order.patientId,
          practitionerId: order.practitionerId,
          isCritical,
          verified: true,
        },
        tenantId,
      ).catch(() => undefined);
      return true;
    }
    return false;
  }

  async listLabOrders(tenantId: string, patientId: string): Promise<LabOrderRecord[]> {
    if (this.repository) {
      return this.repository.listLabOrdersForPatient(tenantId, patientId);
    }
    return Array.from((this.memory ? this.memory.labOrders : this.memoryLabOrders).values()).filter((o) => o.tenantId === tenantId && o.patientId === patientId);
  }

  async listAllTests(tenantId: string): Promise<any[]> {
    if (this.labCatalogRepo) {
      return this.labCatalogRepo.listAllLabTests(tenantId);
    }
    if (this.repository) {
      return this.repository.listAllLabTests(tenantId);
    }
    return [];
  }

  async createLabTest(tenantId: string, dto: UpsertLabTestDto, actorId = 'system') {
    if (!this.labCatalogRepo) throw new NotFoundException('Lab catalog repository unavailable');
    const created = await this.labCatalogRepo.createLabTest(tenantId, dto);
    await this.auditService?.log({ actorId, action: 'master.lab_test.created', resource: 'cln_lab_tests', resourceId: String(created.id), explicitTenantId: tenantId, afterState: created });
    return created;
  }

  async updateLabTest(tenantId: string, id: string, dto: Partial<UpsertLabTestDto>, actorId = 'system') {
    if (!this.labCatalogRepo) throw new NotFoundException('Lab catalog repository unavailable');
    const updated = await this.labCatalogRepo.updateLabTest(tenantId, id, dto);
    await this.auditService?.log({ actorId, action: 'master.lab_test.updated', resource: 'cln_lab_tests', resourceId: id, explicitTenantId: tenantId, afterState: dto as Record<string, unknown> });
    return updated;
  }

  async deleteLabTest(tenantId: string, id: string, actorId = 'system') {
    if (!this.labCatalogRepo) throw new NotFoundException('Lab catalog repository unavailable');
    const res = await this.labCatalogRepo.deleteLabTest(tenantId, id);
    await this.auditService?.log({ actorId, action: 'master.lab_test.deleted', resource: 'cln_lab_tests', resourceId: id, explicitTenantId: tenantId });
    return res;
  }

  async listAllOrders(tenantId: string): Promise<any[]> {
    if (this.repository) {
      return this.repository.listAllLabOrders(tenantId);
    }
    return Array.from((this.memory ? this.memory.labOrders : this.memoryLabOrders).values()).filter(
      (o) => o.tenantId === tenantId,
    );
  }
  private async resolveLabOrder(tenantId: string, labOrderId: string): Promise<LabOrderRecord | null> {
    if (this.repository) {
      const dbOrd = await this.repository.findLabOrderById(tenantId, labOrderId);
      if (dbOrd) return dbOrd;
    }
    const memOrd = (this.memory ? this.memory.labOrders : this.memoryLabOrders).get(labOrderId);
    return memOrd && memOrd.tenantId === tenantId ? memOrd : null;
  }

  /**
   * Generates an official rendered lab report document via the core document template engine.
   */
  async renderLabReportDocument(
    tenantId: string,
    labOrderId: string,
    metadata?: { clinicName?: string; testName?: string },
  ): Promise<string> {
    const order = await this.resolveLabOrder(tenantId, labOrderId);
    if (!order || order.tenantId !== tenantId) return 'Lab order not found';
    if (!this.coreDocuments) return `LAB REPORT: ${order.orderNumber} - ${order.resultValue}`;

    const preview = await this.coreDocuments.renderPreview(tenantId, {
      documentType: 'clinical_lab_report',
      templateCode: 'CLINICAL_LAB_REPORT',
      entityId: order.id,
      context: {
        clinicName: metadata?.clinicName || 'Diagnostic Lab',
        orderNumber: order.orderNumber,
        testName: metadata?.testName || order.testName || order.orderNumber,
        status: order.status,
        resultValue: order.resultValue || 'PENDING',
        resultInterpretation: order.resultInterpretation || 'N/A',
        patient: { id: order.patientId, name: order.patientId },
        document: { number: order.orderNumber, date: order.updatedAt ? new Date(order.updatedAt).toISOString() : new Date().toISOString(), notes: order.resultNotes },
      },
    });
    return preview.html;
  }

  async renderLabReportPdf(
    tenantId: string,
    labOrderId: string,
    options?: { paperPreset?: string; actorId?: string },
  ): Promise<{ buffer: Buffer; filename: string }> {
    const order = await this.resolveLabOrder(tenantId, labOrderId);
    if (!order) throw new Error(`Lab order '${labOrderId}' not found`);
    if (!this.coreDocuments) throw new Error('Core document engine unavailable');
    return this.coreDocuments.renderPdfDocument(
      tenantId,
      {
        documentType: 'clinical_lab_report',
        templateCode: 'CLINICAL_LAB_REPORT',
        entityId: order.id,
        paperConfig: options?.paperPreset ? { presetCode: options.paperPreset } : undefined,
        context: {
          orderNumber: order.orderNumber,
          testName: order.testName || order.orderNumber,
          status: order.status,
          resultValue: order.resultValue || 'PENDING',
          resultInterpretation: order.resultInterpretation || 'N/A',
          patient: { id: order.patientId, name: order.patientId },
          document: { number: order.orderNumber, date: order.updatedAt ? new Date(order.updatedAt).toISOString() : new Date().toISOString(), notes: order.resultNotes },
        },
      },
      options?.actorId || 'system',
    );
  }

  async renderLabReportPreview(
    tenantId: string,
    labOrderId: string,
    options?: { paperPreset?: string; actorId?: string },
  ) {
    const order = await this.resolveLabOrder(tenantId, labOrderId);
    if (!order) throw new Error(`Lab order '${labOrderId}' not found`);
    if (!this.coreDocuments) throw new Error('Core document engine unavailable');
    return this.coreDocuments.renderPreview(
      tenantId,
      {
        documentType: 'clinical_lab_report',
        templateCode: 'CLINICAL_LAB_REPORT',
        entityId: order.id,
        paperConfig: options?.paperPreset ? { presetCode: options.paperPreset } : undefined,
        context: {
          orderNumber: order.orderNumber,
          testName: order.testName || order.orderNumber,
          status: order.status,
          resultValue: order.resultValue || 'PENDING',
          resultInterpretation: order.resultInterpretation || 'N/A',
          patient: { id: order.patientId, name: order.patientId },
          document: { number: order.orderNumber, date: order.updatedAt ? new Date(order.updatedAt).toISOString() : new Date().toISOString(), notes: order.resultNotes },
        },
      },
      options?.actorId || 'system',
    );
  }

}
