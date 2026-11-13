/**
 * @fileoverview Document Templating & Clinical Generation Test
 * @module apps/clinic/modules/21-documents/documents.template.spec
 * @description
 * Verifies dynamic document rendering for prescriptions, lab results, and patient bills
 * using the platform core DocumentsService templating engine.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { DocumentsService as CoreDocumentsService } from '../../../../modules/documents/documents.service';
import { DocumentsService as ClinicDocumentsService } from './documents.service';
import { PrescriptionsService } from '../12-prescriptions/prescriptions.service';
import { LaboratoryService } from '../13-laboratory/laboratory.service';
import { BillingService } from '../16-billing/billing.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Core Document Templating Engine Integration', () => {
  let coreDocumentsService: CoreDocumentsService;
  let clinicDocumentsService: ClinicDocumentsService;
  let prescriptionsService: PrescriptionsService;
  let laboratoryService: LaboratoryService;
  let billingService: BillingService;
  let numberingService: NumberingService;
  let memory: ClinicMemoryStore;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        CoreDocumentsService,
        ClinicDocumentsService,
        NumberingService,
        PrescriptionsService,
        LaboratoryService,
        BillingService,
      ],
    }).compile();

    coreDocumentsService = module.get<CoreDocumentsService>(CoreDocumentsService);
    clinicDocumentsService = module.get<ClinicDocumentsService>(ClinicDocumentsService);
    prescriptionsService = module.get<PrescriptionsService>(PrescriptionsService);
    laboratoryService = module.get<LaboratoryService>(LaboratoryService);
    billingService = module.get<BillingService>(BillingService);
    numberingService = module.get<NumberingService>(NumberingService);
    memory = module.get<ClinicMemoryStore>(ClinicMemoryStore);
  });

  it('should render an official prescription slip with iterative item loops', async () => {
    const tenantId = 'tenant_clinic_doc_1';

    const rx = await prescriptionsService.createPrescription(tenantId, 'enc_rx_01', {
      items: [
        {
          medicationId: 'med_azithro',
          medicationName: 'Azithromycin 500mg',
          dosage: '500mg OD',
          frequency: 'Once Daily',
          durationDays: 3,
          quantity: 3,
        },
        {
          medicationId: 'med_paracetamol',
          medicationName: 'Paracetamol 650mg',
          dosage: '650mg SOS',
          frequency: 'As Needed',
          durationDays: 5,
          quantity: 10,
        },
      ],
    });

    const rendered = await prescriptionsService.renderPrescriptionDocument(tenantId, rx.id, {
      clinicName: 'Metro Health Medical Center',
    });

    expect(rendered).toContain('Metro Health Medical Center');
    expect(rendered).toContain(rx.prescriptionNumber);
    expect(rendered).toContain('Azithromycin 500mg');
    expect(rendered).toContain('Paracetamol 650mg');
  });

  it('should render a diagnostic laboratory report with numerical result interpretation', async () => {
    const tenantId = 'tenant_clinic_doc_2';

    const order = await laboratoryService.createLabOrder(tenantId, 'enc_lab_01', {
      testId: 'test_hba1c',
    });

    await laboratoryService.enterLabResult(tenantId, order.id, {
      resultValue: '7.2%',
      resultNumeric: 7.2,
      resultInterpretation: 'ABNORMAL',
    });

    const rendered = await laboratoryService.renderLabReportDocument(tenantId, order.id, {
      clinicName: 'Apex Diagnostic Labs',
    });

    expect(rendered).toContain('Apex Diagnostic Labs');
    expect(rendered).toContain(order.orderNumber);
    expect(rendered).toContain('7.2%');
    expect(rendered).toContain('ABNORMAL');
  });

  it('should render an itemized billing receipt with lines and totals', async () => {
    const tenantId = 'tenant_clinic_doc_3';

    const inv = await billingService.createInvoice(tenantId, {
      patientId: 'pat_doc_1',
      encounterId: 'enc_doc_1',
      items: [
        {
          itemType: 'CONSULTATION',
          itemCode: 'CONSULT_OPD',
          description: 'Specialist Physician Consultation',
          quantity: 1,
          unitPrice: 120,
        },
        {
          itemType: 'PROCEDURE',
          itemCode: 'PROC_ECG',
          description: '12-Lead Electrocardiogram',
          quantity: 1,
          unitPrice: 80,
        },
      ],
    });

    const rendered = await billingService.renderInvoiceDocument(tenantId, inv.id, 'CityCare Hospital');

    expect(rendered).toContain('CityCare Hospital');
    expect(rendered).toContain(inv.invoiceNumber);
    expect(rendered).toContain('Specialist Physician Consultation');
    expect(rendered).toContain('12-Lead Electrocardiogram');
    expect(rendered).toContain('Total: $200');
  });
});
