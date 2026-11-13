import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { PrescriptionRecord } from '../../clinic.types';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { AuditService } from '../../../../modules/audit/audit.service';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';
import { CreatePrescriptionDto } from '../../dtos/clinic.dtos';

@Injectable()
export class PrescriptionsService {
  private readonly logger = new Logger(PrescriptionsService.name);
  private readonly memoryPrescriptions = new Map<string, PrescriptionRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly numberingService?: NumberingService,
    @Optional() private readonly auditService?: AuditService,
    @Optional() private readonly coreDocuments?: CoreDocumentsService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async createPrescription(tenantId: string, encounterId: string, dto: CreatePrescriptionDto): Promise<PrescriptionRecord> {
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

    // Sequential Atomic Identification via Core NumberingService (Enterprise Standard)
    const rxNum = this.numberingService
      ? await this.numberingService.generateNextNumber(tenantId, 'RX')
      : `RX-${Date.now().toString().slice(-6)}`;
    const id = `rx_${crypto.randomBytes(8).toString('hex')}`;

    const record: PrescriptionRecord = {
      id,
      tenantId,
      prescriptionNumber: rxNum,
      encounterId,
      patientId,
      practitionerId,
      status: 'ISSUED' as any,
      notes: dto.notes?.trim(),
      items: dto.items.map((item) => ({
        id: `rxi_${crypto.randomBytes(6).toString('hex')}`,
        tenantId,
        prescriptionId: id,
        medicationId: item.medicationId,
        medicationName: item.medicationName,
        dosage: item.dosage,
        doseUnit: item.doseUnit,
        route: (item.route || 'ORAL') as any,
        frequency: item.frequency,
        durationDays: item.durationDays,
        quantity: item.quantity,
        instructions: item.instructions,
        refillsAllowed: 0,
        createdAt: new Date(),
      })),
            createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createPrescription(record);
    } else {
      (this.memory ? this.memory.prescriptions : this.memoryPrescriptions).set(id, record);
    }

    if (this.auditService) {
      await this.auditService.log({
        actorId: practitionerId,
        action: 'clinic.prescription.created',
        resource: 'prescription',
        resourceId: record.id,
        explicitTenantId: tenantId,
        details: {
          prescriptionNumber: record.prescriptionNumber,
          patientId: record.patientId,
          itemCount: record.items.length,
          items: record.items.map((i) => i.medicationName),
        },
      });
    }
    if (this.eventBus) {
      this.eventBus.publish(
        'clinic.prescription.issued',
        { prescriptionId: record.id, prescriptionNumber: record.prescriptionNumber, patientId: record.patientId, itemCount: record.items.length },
        tenantId,
      ).catch((err) => this.logger.warn(`Failed to emit prescription event: ${err.message}`));
    }
    this.logger.log(`[PrescriptionsService] Created prescription ${record.prescriptionNumber} for patient ${record.patientId}`);
    return record;
  }

  async listPrescriptions(tenantId: string, patientId: string): Promise<PrescriptionRecord[]> {
    if (this.repository) {
      return this.repository.listPrescriptionsForPatient(tenantId, patientId);
    }
    return Array.from((this.memory ? this.memory.prescriptions : this.memoryPrescriptions).values()).filter((p) => p.tenantId === tenantId && p.patientId === patientId);
  }
  /**
   * Generates a rendered prescription slip via the core document templating engine.
   */
  async renderPrescriptionDocument(
    tenantId: string,
    prescriptionId: string,
    metadata?: { clinicName?: string; patientName?: string; mrn?: string },
  ): Promise<string> {
    const rx = (this.memory ? this.memory.prescriptions : this.memoryPrescriptions).get(prescriptionId);
    if (!rx || rx.tenantId !== tenantId) {
      return 'Prescription not found';
    }
    if (!this.coreDocuments) {
      return `PRESCRIPTION: ${rx.prescriptionNumber} for ${metadata?.patientName || rx.patientId}`;
    }

    try {
      await this.coreDocuments.createTemplate(tenantId, {
        code: 'CLINICAL_RX',
        name: 'Prescription Slip',
        format: 'html',
        headerTemplate: '<div class="header"><h1>{{clinicName}}</h1></div>',
        content: '<div><p>RX: {{prescriptionNumber}}</p><ul>{{#each items}}<li>{{medicationName}} - {{dosage}} ({{quantity}})</li>{{/each}}</ul></div>',
      });
    } catch (_) {}

    const result = await this.coreDocuments.renderDocument(tenantId, 'CLINICAL_RX', {
      clinicName: metadata?.clinicName || 'Clinic Healthcare',
      prescriptionNumber: rx.prescriptionNumber,
      items: rx.items,
    });
    return result.content;
  }

}
