/**
 * @fileoverview Clinic Application Facade Service
 * @module apps/clinic/clinic.service
 * @description
 * High-cohesion orchestrator delegating clinical operations to the 28 modular step services.
 * Follows Gang of Four Facade Pattern and Clean Architecture separation of concerns.
 */

import { Injectable, Optional } from '@nestjs/common';
import { ClinicRepository } from './repositories/clinic.repository';
import { DashboardService } from './modules/dashboard/dashboard.service';
import { PatientRegistrationService } from './modules/patient-registration/patient-registration.service';
import { PatientDirectoryService } from './modules/patient-directory/patient-directory.service';
import { AppointmentsService } from './modules/appointments/appointments.service';
import { QueueService } from './modules/queue/queue.service';
import { PractitionersService } from './modules/practitioners/practitioners.service';
import { EncountersService } from './modules/encounters/encounters.service';
import { EhrService } from './modules/ehr/ehr.service';
import { VitalsService } from './modules/vitals/vitals.service';
import { MedicalHistoryService } from './modules/medical-history/medical-history.service';
import { DiagnosesService } from './modules/diagnoses/diagnoses.service';
import { PrescriptionsService } from './modules/prescriptions/prescriptions.service';
import { LaboratoryService } from './modules/laboratory/laboratory.service';
import { PharmacyService } from './modules/pharmacy/pharmacy.service';
import { ProceduresService } from './modules/procedures/procedures.service';
import { BillingService } from './modules/billing/billing.service';
import { TariffsService } from './modules/tariffs/tariffs.service';
import { TeleconsultationService } from './modules/teleconsultation/teleconsultation.service';
import { PortalService } from './modules/portal/portal.service';
import { NotificationsService } from './modules/notifications/notifications.service';
import { DocumentsService } from './modules/documents/documents.service';
import { ClinicalFormsService } from './modules/clinical-forms/clinical-forms.service';
import { FollowUpService } from './modules/follow-up/follow-up.service';
import { StaffService } from './modules/staff/staff.service';
import { BranchesService } from './modules/branches/branches.service';
import { ReportsService } from './modules/reports/reports.service';
import { ConsentService } from './modules/consent/consent.service';
import { TerminologyService } from './modules/terminology/terminology.service';

import {
  PatientRecord,
  PractitionerRecord,
  AppointmentRecord,
  QueueEntryRecord,
  EncounterRecord,
  ObservationRecord,
  DiagnosisRecord,
  PrescriptionRecord,
  LabOrderRecord,
  InvoiceRecord,
  InvoicePaymentRecord,
  FollowUpRecord,
  PatientEhrSummary,
  ClinicDashboardMetrics,
} from './clinic.types';

import {
  CreatePatientDto,
  CreateAppointmentDto,
  CheckInQueueDto,
  CreateEncounterDto,
  RecordVitalsDto,
  AddDiagnosisDto,
  CreatePrescriptionDto,
  CreateLabOrderDto,
  EnterLabResultDto,
  CreateInvoiceDto,
  RecordPaymentDto,
  CreateFollowUpDto,
} from './dtos/clinic.dtos';

@Injectable()
export class ClinicService {
  constructor(
    public readonly dashboard: DashboardService,
    public readonly patientRegistration: PatientRegistrationService,
    public readonly patientDirectory: PatientDirectoryService,
    public readonly appointments: AppointmentsService,
    public readonly queue: QueueService,
    public readonly practitioners: PractitionersService,
    public readonly encounters: EncountersService,
    public readonly ehr: EhrService,
    public readonly vitals: VitalsService,
    public readonly medicalHistory: MedicalHistoryService,
    public readonly diagnoses: DiagnosesService,
    public readonly prescriptions: PrescriptionsService,
    public readonly laboratory: LaboratoryService,
    public readonly pharmacy: PharmacyService,
    public readonly procedures: ProceduresService,
    public readonly billing: BillingService,
    public readonly tariffs: TariffsService,
    public readonly teleconsultation: TeleconsultationService,
    public readonly portal: PortalService,
    public readonly notifications: NotificationsService,
    public readonly documents: DocumentsService,
    public readonly clinicalForms: ClinicalFormsService,
    public readonly followUp: FollowUpService,
    public readonly staff: StaffService,
    public readonly branches: BranchesService,
    public readonly reports: ReportsService,
    public readonly consent: ConsentService,
    public readonly terminology: TerminologyService,
    @Optional() private readonly repository?: ClinicRepository,
  ) {}

  // 01. Dashboard
  getDashboardMetrics(tenantId: string): Promise<ClinicDashboardMetrics> {
    return this.dashboard.getMetrics(tenantId);
  }

  // 02. Patient Registration
  registerPatient(tenantId: string, dto: CreatePatientDto): Promise<PatientRecord> {
    return this.patientRegistration.registerPatient(tenantId, dto);
  }

  // 03. Patient Directory
  searchPatients(tenantId: string, query: string): Promise<PatientRecord[]> {
    return this.patientDirectory.searchPatients(tenantId, query);
  }
  getPatient(tenantId: string, idOrMrn: string): Promise<PatientRecord> {
    return this.patientDirectory.getPatient(tenantId, idOrMrn);
  }

  // 04. Appointments
  createAppointment(tenantId: string, dto: CreateAppointmentDto): Promise<AppointmentRecord> {
    return this.appointments.createAppointment(tenantId, dto);
  }
  cancelAppointment(tenantId: string, id: string, reason: string): Promise<boolean> {
    return this.appointments.cancelAppointment(tenantId, id, reason);
  }
  listAppointments(tenantId: string, filter: { patientId?: string; practitionerId?: string; date?: string }): Promise<AppointmentRecord[]> {
    return this.appointments.listAppointments(tenantId, filter);
  }

  // 05. Queue
  checkInToQueue(tenantId: string, dto: CheckInQueueDto): Promise<QueueEntryRecord> {
    return this.queue.checkInToQueue(tenantId, dto);
  }
  callNextPatient(tenantId: string, id: string): Promise<boolean> {
    return this.queue.callNextPatient(tenantId, id);
  }
  listQueue(tenantId: string, practitionerId?: string): Promise<QueueEntryRecord[]> {
    return this.queue.listQueue(tenantId, practitionerId);
  }

  // 06. Practitioners
  registerPractitioner(
    tenantId: string,
    dto: { licenseNumber: string; firstName: string; lastName: string; specialty: string; consultationFee?: number },
  ): Promise<PractitionerRecord> {
    return this.practitioners.registerPractitioner(tenantId, dto);
  }
  getPractitioner(tenantId: string, id: string): Promise<PractitionerRecord> {
    return this.practitioners.getPractitioner(tenantId, id);
  }
  listPractitioners(tenantId: string): Promise<PractitionerRecord[]> {
    return this.practitioners.listPractitioners(tenantId);
  }

  // 07. Encounters
  startEncounter(tenantId: string, dto: CreateEncounterDto): Promise<EncounterRecord> {
    return this.encounters.startEncounter(tenantId, dto);
  }
  getEncounter(tenantId: string, id: string): Promise<EncounterRecord> {
    return this.encounters.getEncounter(tenantId, id);
  }
  finalizeEncounter(tenantId: string, id: string): Promise<boolean> {
    return this.encounters.finalizeEncounter(tenantId, id);
  }

  // 08. EHR
  getPatientEhrSummary(tenantId: string, patientId: string): Promise<PatientEhrSummary> {
    return this.ehr.getPatientEhrSummary(tenantId, patientId);
  }

  // 09. Vitals
  recordVitals(tenantId: string, patientId: string, dto: RecordVitalsDto, encounterId?: string): Promise<ObservationRecord> {
    return this.vitals.recordVitals(tenantId, patientId, dto, encounterId);
  }
  getVitalsHistory(tenantId: string, patientId: string): Promise<ObservationRecord[]> {
    return this.vitals.getVitalsHistory(tenantId, patientId);
  }

  // 11. Diagnoses
  addDiagnosis(tenantId: string, encounterId: string, dto: AddDiagnosisDto): Promise<DiagnosisRecord> {
    return this.diagnoses.addDiagnosis(tenantId, encounterId, dto);
  }
  listDiagnoses(tenantId: string, encounterId: string): Promise<DiagnosisRecord[]> {
    return this.diagnoses.listDiagnoses(tenantId, encounterId);
  }

  // 12. Prescriptions
  createPrescription(tenantId: string, encounterId: string, dto: CreatePrescriptionDto): Promise<PrescriptionRecord> {
    return this.prescriptions.createPrescription(tenantId, encounterId, dto);
  }
  listPrescriptions(tenantId: string, patientId: string): Promise<PrescriptionRecord[]> {
    return this.prescriptions.listPrescriptions(tenantId, patientId);
  }

  // 13. Laboratory
  createLabOrder(tenantId: string, encounterId: string, dto: CreateLabOrderDto): Promise<LabOrderRecord> {
    return this.laboratory.createLabOrder(tenantId, encounterId, dto);
  }
  enterLabResult(tenantId: string, id: string, dto: EnterLabResultDto): Promise<boolean> {
    return this.laboratory.enterLabResult(tenantId, id, dto);
  }
  verifyLabResult(tenantId: string, id: string, reviewer: string): Promise<boolean> {
    return this.laboratory.verifyLabResult(tenantId, id, reviewer);
  }
  listLabOrders(tenantId: string, patientId: string): Promise<LabOrderRecord[]> {
    return this.laboratory.listLabOrders(tenantId, patientId);
  }

  // 16. Billing
  createInvoice(tenantId: string, dto: CreateInvoiceDto): Promise<InvoiceRecord> {
    return this.billing.createInvoice(tenantId, dto);
  }
  recordPayment(tenantId: string, invoiceId: string, dto: RecordPaymentDto): Promise<InvoicePaymentRecord> {
    return this.billing.recordPayment(tenantId, invoiceId, dto);
  }
  listInvoices(tenantId: string, patientId: string): Promise<InvoiceRecord[]> {
    return this.billing.listInvoices(tenantId, patientId);
  }

  // 23. Follow-up
  createFollowUp(tenantId: string, encounterId: string, dto: CreateFollowUpDto): Promise<FollowUpRecord> {
    return this.followUp.createFollowUp(tenantId, encounterId, dto);
  }
}
