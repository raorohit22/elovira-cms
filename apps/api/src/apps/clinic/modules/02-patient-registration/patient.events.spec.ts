/**
 * @fileoverview CloudEvents Domain Telemetry & Reactive Event Bus Integration Test
 * @module apps/clinic/modules/02-patient-registration/patient.events.spec
 * @description
 * Verifies decoupled reactive event dispatching (exact and wildcard) via core EventBusService:
 * Patient registration, prescription issuance, and invoice payment telemetry.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { EventBusService, PlatformEvent } from '../../../../modules/events/event-bus.service';
import { PatientRegistrationService } from './patient-registration.service';
import { PrescriptionsService } from '../12-prescriptions/prescriptions.service';
import { BillingService } from '../16-billing/billing.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Domain Event Bus Telemetry Integration', () => {
  let eventBus: EventBusService;
  let patientRegService: PatientRegistrationService;
  let prescriptionsService: PrescriptionsService;
  let billingService: BillingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        EventBusService,
        NumberingService,
        PatientRegistrationService,
        PrescriptionsService,
        BillingService,
      ],
    }).compile();

    eventBus = module.get<EventBusService>(EventBusService);
    patientRegService = module.get<PatientRegistrationService>(PatientRegistrationService);
    prescriptionsService = module.get<PrescriptionsService>(PrescriptionsService);
    billingService = module.get<BillingService>(BillingService);
  });

  it('should publish clinic.patient.registered event when a new patient is registered', async () => {
    const tenantId = 'tenant_clinic_evt_1';
    const receivedEvents: PlatformEvent[] = [];

    const unsubscribe = eventBus.subscribe('clinic.patient.registered', (event) => {
      receivedEvents.push(event);
    });

    const patient = await patientRegService.registerPatient(tenantId, {
      firstName: 'David',
      lastName: 'Miller',
      phone: '+141555501',
      dateOfBirth: '1979-04-12',
      gender: 'MALE',
    });

    expect(receivedEvents.length).toBe(1);
    expect(receivedEvents[0].name).toBe('clinic.patient.registered');
    expect(receivedEvents[0].tenantId).toBe(tenantId);
    expect(receivedEvents[0].payload.patientId).toBe(patient.id);
    expect(receivedEvents[0].payload.mrn).toBe(patient.mrn);
    expect(receivedEvents[0].payload.name).toBe('David Miller');

    unsubscribe();
  });

  it('should stream events across prescription issuance and billing via wildcard subscriptions', async () => {
    const tenantId = 'tenant_clinic_evt_2';
    const wildcardEvents: PlatformEvent[] = [];

    const unsubscribe = eventBus.subscribe('clinic.*', (event) => {
      wildcardEvents.push(event);
    });

    // 1. Prescription event
    const rx = await prescriptionsService.createPrescription(tenantId, 'enc_evt_1', {
      items: [
        {
          medicationId: 'med_metformin',
          medicationName: 'Metformin 500mg',
          dosage: '500mg BID',
          frequency: 'Twice Daily',
          durationDays: 30,
          quantity: 60,
        },
      ],
    });

    // 2. Billing events
    const inv = await billingService.createInvoice(tenantId, {
      patientId: 'pat_evt_02',
      items: [
        {
          itemType: 'CONSULTATION',
          itemCode: 'OPD_MED',
          description: 'Endocrinology Follow-up',
          quantity: 1,
          unitPrice: 150,
        },
      ],
    });

    const payment = await billingService.recordPayment(tenantId, inv.id, {
      amount: 150,
      paymentMethod: 'CREDIT_CARD',
    });

    expect(wildcardEvents.length).toBe(3);
    const eventNames = wildcardEvents.map((e) => e.name);
    expect(eventNames).toContain('clinic.prescription.issued');
    expect(eventNames).toContain('clinic.invoice.created');
    expect(eventNames).toContain('clinic.invoice.paid');

    unsubscribe();
  });
});
