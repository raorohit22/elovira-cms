/**
 * @fileoverview Regional Fiscalization & Healthcare Tax Compliance Integration Test
 * @module apps/clinic/modules/16-billing/billing.regional.spec
 * @description
 * Verifies jurisdiction-specific medical tax computations (GST / VAT) and e-Invoice
 * generation (ZATCA TLV QR code) for clinic billing operations.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { RegionalService } from '../../../../modules/regional/regional.service';
import { BillingService } from './billing.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Regional Fiscalization & Tax Compliance Integration', () => {
  let regionalService: RegionalService;
  let billingService: BillingService;
  let numberingService: NumberingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [ClinicMemoryStore, RegionalService, NumberingService, BillingService],
    }).compile();

    regionalService = module.get<RegionalService>(RegionalService);
    billingService = module.get<BillingService>(BillingService);
    numberingService = module.get<NumberingService>(NumberingService);
  });

  it('should calculate India GST rules (CGST/SGST vs IGST) on clinical services', async () => {
    const tenantId = 'tenant_clinic_tax_in';

    // 1. Intra-State supply (Delhi to Delhi) -> CGST 9% + SGST 9%
    const intra = await billingService.calculateRegionalTax(tenantId, 1000, 'IN', 'DL', 'DL');
    expect(intra).toBeDefined();
    expect(intra?.totalTax).toBe(180);
    expect(intra?.grandTotal).toBe(1180);
    expect(intra?.isInterState).toBe(false);

    // 2. Inter-State supply (Delhi to Maharashtra) -> IGST 18%
    const inter = await billingService.calculateRegionalTax(tenantId, 1000, 'IN', 'DL', 'MH');
    expect(inter).toBeDefined();
    expect(inter?.totalTax).toBe(180);
    expect(inter?.isInterState).toBe(true);
  });

  it('should generate compliant ZATCA electronic invoice with Base64 TLV QR code for KSA clinics', async () => {
    const tenantId = 'tenant_clinic_zatca_sa';

    const invoice = await billingService.createInvoice(tenantId, {
      patientId: 'pat_zatca_01',
      items: [
        {
          itemType: 'CONSULTATION',
          itemCode: 'OPD_SPECIALIST',
          description: 'Cardiology Consultation',
          quantity: 1,
          unitPrice: 500,
        },
      ],
      taxAmount: 75,
    });

    const einv = await billingService.generateElectronicInvoice(tenantId, invoice.id, {
      sellerName: 'Riyadh Specialized Medical Center',
      sellerTaxId: '310123456700003',
      countryCode: 'SA',
      buyerName: 'Ahmed Al-Mansoor',
    });

    expect(einv).toBeDefined();
    expect(einv?.tenantId).toBe(tenantId);
    expect(einv?.invoiceId).toBe(invoice.id);
    expect(einv?.signedQrCode).toBeDefined();
    expect(einv?.signedQrCode.length).toBeGreaterThan(20);
    expect(einv?.irnOrUuid).toBeDefined();
  });
});
