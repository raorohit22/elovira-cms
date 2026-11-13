import { Injectable } from '@nestjs/common';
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
  DocumentRecord,
  PatientConsentRecord,
} from '../clinic.types';

@Injectable()
export class ClinicMemoryStore {
  public readonly patients = new Map<string, PatientRecord>();
  public readonly practitioners = new Map<string, PractitionerRecord>();
  public readonly appointments = new Map<string, AppointmentRecord>();
  public readonly queue = new Map<string, QueueEntryRecord>();
  public readonly encounters = new Map<string, EncounterRecord>();
  public readonly vitals = new Map<string, ObservationRecord>();
  public readonly diagnoses = new Map<string, DiagnosisRecord>();
  public readonly prescriptions = new Map<string, PrescriptionRecord>();
  public readonly labOrders = new Map<string, LabOrderRecord>();
  public readonly invoices = new Map<string, InvoiceRecord>();
  public readonly payments = new Map<string, InvoicePaymentRecord>();
  public readonly followUps = new Map<string, FollowUpRecord>();
  public readonly documents = new Map<string, DocumentRecord>();
  public readonly consents = new Map<string, PatientConsentRecord>();

  clear() {
    this.patients.clear();
    this.practitioners.clear();
    this.appointments.clear();
    this.queue.clear();
    this.encounters.clear();
    this.vitals.clear();
    this.diagnoses.clear();
    this.prescriptions.clear();
    this.labOrders.clear();
    this.invoices.clear();
    this.payments.clear();
    this.followUps.clear();
    this.documents.clear();
    this.consents.clear();
  }
}
