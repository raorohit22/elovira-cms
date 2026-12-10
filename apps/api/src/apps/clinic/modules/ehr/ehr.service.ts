import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { AuditService } from '../../../../modules/audit/audit.service';
import {
  PatientEhrSummary,
  PatientRecord,
  EncounterRecord,
  ObservationRecord,
  PrescriptionRecord,
  LabOrderRecord,
  InvoiceRecord,
} from '../../clinic.types';

@Injectable()
export class EhrService {
  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly auditService?: AuditService,
  ) {}

  async getPatientEhrSummary(tenantId: string, patientId: string): Promise<PatientEhrSummary> {
    if (!this.repository && !this.memory) {
      throw new Error('Persistence repository or memory store required for EHR aggregation');
    }

    if (!this.repository && this.memory) {
      let patient: any = null;
      for (const p of this.memory.patients.values()) {
        if (p.tenantId === tenantId && (p.id === patientId || p.mrn === patientId)) {
          patient = p;
          break;
        }
      }
      if (!patient) throw new NotFoundException(`Patient '${patientId}' not found for tenant: ${tenantId}`);

      const encounters = Array.from(this.memory.encounters.values()).filter((e: any) => e.tenantId === tenantId && e.patientId === patient.id);
      const vitals = Array.from(this.memory.vitals.values()).filter((v: any) => v.tenantId === tenantId && v.patientId === patient.id);
      const prescriptions = Array.from(this.memory.prescriptions.values()).filter((rx: any) => rx.tenantId === tenantId && rx.patientId === patient.id);
      const labOrders = Array.from(this.memory.labOrders.values()).filter((lo: any) => lo.tenantId === tenantId && lo.patientId === patient.id);
      const invoices = Array.from(this.memory.invoices.values()).filter((inv: any) => inv.tenantId === tenantId && inv.patientId === patient.id);

      let outstanding = 0;
      for (const inv of invoices as any[]) {
        outstanding += Number(inv.balanceAmount) || 0;
      }
      const latestVitals = vitals.length > 0 ? (vitals[vitals.length - 1] as any) : undefined;

      if (this.auditService) {
        await this.auditService.log({
          actorId: 'practitioner_system',
          action: 'clinic.ehr.viewed',
          resource: 'patient_ehr',
          resourceId: patient.id,
          explicitTenantId: tenantId,
          details: { mrn: patient.mrn, patientName: `${patient.firstName} ${patient.lastName}` },
        });
      }
      return {
        patient,
        encountersCount: encounters.length,
        latestVitals,
        allEncounters: encounters as any,
        allPrescriptions: prescriptions as any,
        allLabOrders: labOrders as any,
        recentLabOrders: labOrders as any,
        billingSummary: {
          invoicesCount: invoices.length,
          outstandingBalance: Math.round(outstanding * 100) / 100,
        },
      };
    }

    let patient: PatientRecord | null = await this.repository.findById(patientId, tenantId);
    if (!patient) {
      patient = await this.repository.findPatientByMrn(tenantId, patientId);
    }
    if (!patient) {
      throw new NotFoundException(`Patient '${patientId}' not found for tenant: ${tenantId}`);
    }

    const [encounters, vitals, prescriptions, labOrders, invoices] = await Promise.all([
      this.repository.listEncountersForPatient(tenantId, patient.id),
      this.repository.getObservationsForPatient(tenantId, patient.id),
      this.repository.listPrescriptionsForPatient(tenantId, patient.id),
      this.repository.listLabOrdersForPatient(tenantId, patient.id),
      this.repository.listInvoicesForPatient(tenantId, patient.id),
    ]);

    let outstanding = 0;
    for (const inv of invoices) {
      outstanding += Number(inv.balanceAmount) || 0;
    }

    const latestVitals = vitals.length > 0 ? vitals[vitals.length - 1] : undefined;

    if (this.auditService) {
      await this.auditService.log({
        actorId: 'practitioner_system',
        action: 'clinic.ehr.viewed',
        resource: 'patient_ehr',
        resourceId: patient.id,
        explicitTenantId: tenantId,
        details: { mrn: patient.mrn, patientName: `${patient.firstName} ${patient.lastName}` },
      });
    }
    return {
      patient,
      encountersCount: encounters.length,
      latestVitals,
      allEncounters: encounters,
      allPrescriptions: prescriptions,
      allLabOrders: labOrders,
      recentLabOrders: labOrders,
      billingSummary: {
        invoicesCount: invoices.length,
        outstandingBalance: Math.round(outstanding * 100) / 100,
      },
    };
  }
}
