/**
 * @fileoverview Test Suite for Regional Compliance, Taxes & Fiscalization Engine
 * @module modules/regional/regional.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { RegionalService } from './regional.service';

describe('RegionalService (ERPNext Regional Localization Lifecycle)', () => {
  let service: RegionalService;
  const tenantId = 't_enterprise_regional_01';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [RegionalService],
    }).compile();

    service = module.get<RegionalService>(RegionalService);
  });

  it('should register compliance profiles and configure country tax rules', async () => {
    // 1. Register Indian GST Profile
    const profile = await service.createComplianceProfile(tenantId, {
      countryCode: 'IN',
      taxId: '27AABCU9603R1ZM',
      companyLegalName: 'Apex Industrial Dynamics India Pvt Ltd',
      city: 'Mumbai',
      state: 'Maharashtra',
      postalCode: '400001',
      currency: 'INR',
    });

    expect(profile.id).toBeDefined();
    expect(profile.countryCode).toBe('IN');
    expect(profile.currency).toBe('INR');

    // 2. Add Tax Rule for IGST
    const rule = await service.createTaxRule(tenantId, {
      ruleName: 'IGST 18% Standard',
      countryCode: 'IN',
      taxType: 'GST_IGST',
      rate: 0.18,
      isInterState: true,
      hsnSacCode: '998311',
      glTaxAccountId: 'acc_igst_output',
    });

    expect(rule.id).toBeDefined();
    expect(rule.rate).toBe(0.18);
  });

  it('should accurately calculate India GST for intra-state (CGST+SGST) vs inter-state (IGST)', async () => {
    // Scenario A: Intra-state (Maharashtra -> Maharashtra) => CGST (9%) + SGST (9%)
    const intraRes = await service.calculateTax(tenantId, {
      countryCode: 'IN',
      subtotal: 100000,
      fromState: 'Maharashtra',
      toState: 'Maharashtra',
    });

    expect(intraRes.isInterState).toBe(false);
    expect(intraRes.taxLines).toHaveLength(2);
    expect(intraRes.taxLines[0].taxType).toBe('GST_CGST');
    expect(intraRes.taxLines[0].taxAmount).toBe(9000);
    expect(intraRes.taxLines[1].taxType).toBe('GST_SGST');
    expect(intraRes.taxLines[1].taxAmount).toBe(9000);
    expect(intraRes.totalTax).toBe(18000);
    expect(intraRes.grandTotal).toBe(118000);

    // Scenario B: Inter-state (Maharashtra -> Karnataka) => IGST (18%)
    const interRes = await service.calculateTax(tenantId, {
      countryCode: 'IN',
      subtotal: 100000,
      fromState: 'Maharashtra',
      toState: 'Karnataka',
    });

    expect(interRes.isInterState).toBe(true);
    expect(interRes.taxLines).toHaveLength(1);
    expect(interRes.taxLines[0].taxType).toBe('GST_IGST');
    expect(interRes.taxLines[0].taxAmount).toBe(18000);
    expect(interRes.grandTotal).toBe(118000);

    // Scenario C: Saudi Arabia standard 15% VAT
    const ksaRes = await service.calculateTax(tenantId, {
      countryCode: 'SA',
      subtotal: 50000,
    });
    expect(ksaRes.taxLines[0].taxType).toBe('VAT');
    expect(ksaRes.taxLines[0].rate).toBe(0.15);
    expect(ksaRes.totalTax).toBe(7500);
    expect(ksaRes.grandTotal).toBe(57500);
  });

  it('should enforce withholding tax (TDS) threshold rules and deduction calculation', async () => {
    await service.createWithholdingRule(tenantId, {
      sectionCode: '194J',
      sectionName: 'Fees for Professional Services',
      rate: 0.10,
      thresholdAmount: 30000,
      glAccountId: 'acc_tds_194j_payable',
    });

    // Bill below threshold (20,000 < 30,000 with 0 YTD) -> No TDS deducted
    const belowRes = await service.calculateWithholding(tenantId, {
      sectionCode: '194J',
      billAmount: 20000,
      ytdAmount: 0,
    });
    expect(belowRes.applicable).toBe(false);
    expect(belowRes.whtAmount).toBe(0);
    expect(belowRes.netPayable).toBe(20000);

    // Bill above threshold (50,000 >= 30,000) -> 10% TDS deducted
    const aboveRes = await service.calculateWithholding(tenantId, {
      sectionCode: '194J',
      billAmount: 50000,
      ytdAmount: 0,
    });
    expect(aboveRes.applicable).toBe(true);
    expect(aboveRes.whtAmount).toBe(5000);
    expect(aboveRes.netPayable).toBe(45000);
  });

  it('should generate compliant e-invoices with ZATCA TLV Base64 QR code and Indian IRN', async () => {
    // 1. Saudi Arabia ZATCA Fatoora TLV E-Invoice
    const zatcaInvoice = await service.generateEInvoice(tenantId, {
      invoiceId: 'inv_ksa_99812',
      invoiceNumber: 'INV-2026-KSA-001',
      issueDate: '2026-10-18T10:00:00Z',
      sellerName: 'Al-Riyadh Precision Contracting LLC',
      sellerTaxId: '310123456700003',
      totalAmount: 1150.00,
      taxAmount: 150.00,
      countryCode: 'SA',
    });

    expect(zatcaInvoice.id).toBeDefined();
    expect(zatcaInvoice.irnOrUuid).toBeDefined();
    expect(zatcaInvoice.complianceStatus).toBe('COMPLIANT');
    expect(zatcaInvoice.signedQrCode).toBeDefined();

    // Verify TLV decoding
    const tlvBuffer = Buffer.from(zatcaInvoice.signedQrCode, 'base64');
    expect(tlvBuffer[0]).toBe(1); // Tag 1 (Seller Name)
    const sellerLen = tlvBuffer[1];
    const sellerVal = tlvBuffer.slice(2, 2 + sellerLen).toString('utf8');
    expect(sellerVal).toBe('Al-Riyadh Precision Contracting LLC');

    // 2. India GST E-Invoice with 64-char IRN
    const indiaInvoice = await service.generateEInvoice(tenantId, {
      invoiceId: 'inv_ind_77123',
      invoiceNumber: 'INV-2026-IND-001',
      issueDate: '2026-10-18T10:00:00Z',
      sellerName: 'Apex Industrial Dynamics India Pvt Ltd',
      sellerTaxId: '27AABCU9603R1ZM',
      totalAmount: 118000.00,
      taxAmount: 18000.00,
      countryCode: 'IN',
    });

    expect(indiaInvoice.irnOrUuid).toHaveLength(64);
    expect(indiaInvoice.complianceStatus).toBe('COMPLIANT');
    expect(indiaInvoice.responsePayload.gstnAckNo).toBeDefined();
  });
});
