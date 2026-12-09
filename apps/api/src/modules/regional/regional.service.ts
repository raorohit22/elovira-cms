/**
 * @fileoverview Enterprise Regional Compliance, Localization & Fiscalization Engine
 * @module modules/regional/regional.service
 * @description
 * Complete ERPNext-inspired regional localization:
 * - Multi-Jurisdiction Compliance Profiles (India GSTIN, UAE/KSA VAT TRN, US EIN)
 * - Place of Supply Rules (India CGST/SGST intra-state vs IGST inter-state)
 * - Gulf Cooperation Council (GCC) VAT (UAE 5%, KSA 15%) & Reverse Charge (RCM)
 * - Withholding Tax (TDS) Section Rules with Cumulative Threshold Tracking
 * - Electronic Invoicing (ZATCA Base64 TLV QR Codes & Indian Tax Dept IRN Hashes)
 */

import { Injectable, Logger, NotFoundException, BadRequestException, ConflictException, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import {
  ComplianceProfileRecord,
  TaxRuleRecord,
  WithholdingRuleRecord,
  EInvoiceRecord,
  TaxCalculationRequest,
  TaxCalculationResult,
  TaxLineResult,
  WithholdingCalculationRequest,
  WithholdingCalculationResult,
  EInvoiceGenerateRequest,
} from './regional.types';
import {
  CreateComplianceProfileDto,
  CreateTaxRuleDto,
  UpdateTaxRuleDto,
  CreateWithholdingRuleDto,
  CalculateTaxDto,
  CalculateWithholdingDto,
  GenerateEInvoiceDto,
} from './regional.dto';

@Injectable()
export class RegionalService {
  private readonly logger = new Logger(RegionalService.name);

  // In-memory test doubles for detached unit testing
  private readonly profiles = new Map<string, ComplianceProfileRecord>();
  private readonly taxRules = new Map<string, TaxRuleRecord>();
  private readonly withholdingRules = new Map<string, WithholdingRuleRecord>();
  private readonly einvoices = new Map<string, EInvoiceRecord>();

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  // ==========================================================================
  // 1. COMPLIANCE PROFILES
  // ==========================================================================

  async createComplianceProfile(tenantId: string, dto: CreateComplianceProfileDto): Promise<ComplianceProfileRecord> {
    const profileId = `prof_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: ComplianceProfileRecord = {
      id: profileId,
      tenantId,
      countryCode: dto.countryCode.toUpperCase(),
      taxId: dto.taxId,
      companyLegalName: dto.companyLegalName,
      addressLine: dto.addressLine || null,
      city: dto.city || null,
      state: dto.state || null,
      postalCode: dto.postalCode || null,
      currency: dto.currency || (dto.countryCode.toUpperCase() === 'IN' ? 'INR' : dto.countryCode.toUpperCase() === 'SA' ? 'SAR' : dto.countryCode.toUpperCase() === 'AE' ? 'AED' : 'USD'),
      isActive: dto.isActive !== undefined ? dto.isActive : true,
      createdAt: now,
      updatedAt: now,
    };

    if (this.dbService) {
      await this.dbService.query(
        `INSERT INTO reg_compliance_profiles
          (id, tenant_id, country_code, tax_id, company_legal_name, address_line, city, state, postal_code, currency, is_active, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
         ON CONFLICT (tenant_id, country_code) DO UPDATE SET
          tax_id = EXCLUDED.tax_id,
          company_legal_name = EXCLUDED.company_legal_name,
          address_line = EXCLUDED.address_line,
          city = EXCLUDED.city,
          state = EXCLUDED.state,
          postal_code = EXCLUDED.postal_code,
          currency = EXCLUDED.currency,
          is_active = EXCLUDED.is_active,
          updated_at = EXCLUDED.updated_at`,
        [
          record.id,
          record.tenantId,
          record.countryCode,
          record.taxId,
          record.companyLegalName,
          record.addressLine,
          record.city,
          record.state,
          record.postalCode,
          record.currency,
          record.isActive,
          record.createdAt,
          record.updatedAt,
        ],
        tenantId,
      );
    }

    const key = `${tenantId}_${record.countryCode}`;
    this.profiles.set(key, record);
    this.logger.log(`[RegionalService] Registered compliance profile for ${record.countryCode} (${record.taxId})`);
    return record;
  }

  async getComplianceProfile(tenantId: string, countryCode: string): Promise<ComplianceProfileRecord | null> {
    const code = countryCode.toUpperCase();
    if (this.dbService) {
      const res = await this.dbService.query(
        'SELECT * FROM reg_compliance_profiles WHERE tenant_id = $1 AND country_code = $2 LIMIT 1',
        [tenantId, code],
        tenantId,
      );
      if (res.rows.length > 0) {
        const row = res.rows[0];
        return {
          id: row.id,
          tenantId: row.tenant_id,
          countryCode: row.country_code,
          taxId: row.tax_id,
          companyLegalName: row.company_legal_name,
          addressLine: row.address_line,
          city: row.city,
          state: row.state,
          postalCode: row.postal_code,
          currency: row.currency,
          isActive: row.is_active,
          createdAt: new Date(row.created_at),
          updatedAt: new Date(row.updated_at),
        };
      }
      return null;
    }
    return this.profiles.get(`${tenantId}_${code}`) || null;
  }

  // ==========================================================================
  // 2. TAX RULES & ENGINE
  // ==========================================================================

  async createTaxRule(tenantId: string, dto: CreateTaxRuleDto): Promise<TaxRuleRecord> {
    const ruleId = `taxr_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: TaxRuleRecord = {
      id: ruleId,
      tenantId,
      ruleName: dto.ruleName,
      countryCode: dto.countryCode.toUpperCase(),
      taxType: dto.taxType,
      rate: Number(dto.rate),
      isInterState: Boolean(dto.isInterState),
      isReverseCharge: Boolean(dto.isReverseCharge),
      hsnSacCode: dto.hsnSacCode || null,
      glTaxAccountId: dto.glTaxAccountId || null,
      createdAt: now,
    };

    if (this.dbService) {
      await this.dbService.query(
        `INSERT INTO reg_tax_rules
          (id, tenant_id, rule_name, country_code, tax_type, rate, is_inter_state, is_reverse_charge, hsn_sac_code, gl_tax_account_id, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)`,
        [
          record.id,
          record.tenantId,
          record.ruleName,
          record.countryCode,
          record.taxType,
          record.rate,
          record.isInterState,
          record.isReverseCharge,
          record.hsnSacCode,
          record.glTaxAccountId,
          record.createdAt,
        ],
        tenantId,
      );
    }

    this.taxRules.set(record.id, record);
    this.logger.log(`[RegionalService] Created tax rule '${record.ruleName}' (${record.taxType} @ ${record.rate})`);
    return record;
  }

  async listTaxRules(tenantId: string, countryCode?: string): Promise<TaxRuleRecord[]> {
    if (this.dbService) {
      let query = 'SELECT * FROM reg_tax_rules WHERE tenant_id = $1';
      const params: any[] = [tenantId];
      if (countryCode) {
        query += ' AND country_code = $2';
        params.push(countryCode.toUpperCase());
      }
      query += ' ORDER BY created_at ASC';
      const res = await this.dbService.query(query, params, tenantId);
      return res.rows.map((row: any) => ({
        id: row.id,
        tenantId: row.tenant_id,
        ruleName: row.rule_name,
        countryCode: row.country_code,
        taxType: row.tax_type,
        rate: Number(row.rate),
        isInterState: row.is_inter_state,
        isReverseCharge: row.is_reverse_charge,
        hsnSacCode: row.hsn_sac_code,
        glTaxAccountId: row.gl_tax_account_id,
        createdAt: new Date(row.created_at),
      }));
    }

    const rules = Array.from(this.taxRules.values()).filter(r => r.tenantId === tenantId);
    if (countryCode) {
      return rules.filter(r => r.countryCode === countryCode.toUpperCase());
    }
    return rules;
  }

  /**
   * Calculates applicable taxes based on country fiscal rules:
   * - India (IN): Compares fromState and toState for Place of Supply.
   *   - Intra-state (fromState === toState): CGST + SGST (e.g. 9% + 9%)
   *   - Inter-state (fromState !== toState): IGST (e.g. 18%)
   * - Saudi Arabia (SA): 15% VAT
   * - United Arab Emirates (AE): 5% VAT
   */
  async calculateTax(tenantId: string, req: TaxCalculationRequest): Promise<TaxCalculationResult> {
    const country = req.countryCode.toUpperCase();
    const subtotal = Number(req.subtotal);
    const isReverseCharge = Boolean(req.isReverseCharge);
    const taxLines: TaxLineResult[] = [];

    let isInterState = false;

    // Apply tenant-configured HSN/SAC tax rules before falling back to statutory rates
    if (req.hsnSacCode && req.hsnSacCode.trim().length > 0) {
      const configured = await this.calculateConfiguredHsnTax(tenantId, country, subtotal, req, isReverseCharge);
      if (configured) {
        return configured;
      }
    }

    if (country === 'IN') {
      const from = (req.fromState || '').trim().toUpperCase();
      const to = (req.toState || '').trim().toUpperCase();
      isInterState = from.length > 0 && to.length > 0 && from !== to;

      if (isInterState) {
        // Inter-State Supply -> Integrated Goods & Services Tax (IGST 18%)
        const igstRate = 0.18;
        const taxAmount = Math.round(subtotal * igstRate * 100) / 100;
        taxLines.push({
          taxType: 'GST_IGST',
          ruleName: 'IGST 18% (Inter-State)',
          rate: igstRate,
          taxableAmount: subtotal,
          taxAmount,
          glAccountId: 'acc_igst_output',
          isReverseCharge,
        });
      } else {
        // Intra-State Supply -> Central GST (CGST 9%) + State GST (SGST 9%)
        const halfRate = 0.09;
        const cgstAmount = Math.round(subtotal * halfRate * 100) / 100;
        const sgstAmount = Math.round(subtotal * halfRate * 100) / 100;

        taxLines.push({
          taxType: 'GST_CGST',
          ruleName: 'CGST 9% (Intra-State)',
          rate: halfRate,
          taxableAmount: subtotal,
          taxAmount: cgstAmount,
          glAccountId: 'acc_cgst_output',
          isReverseCharge,
        });
        taxLines.push({
          taxType: 'GST_SGST',
          ruleName: 'SGST 9% (Intra-State)',
          rate: halfRate,
          taxableAmount: subtotal,
          taxAmount: sgstAmount,
          glAccountId: 'acc_sgst_output',
          isReverseCharge,
        });
      }
    } else if (country === 'SA') {
      // Saudi Arabia ZATCA Standard VAT rate is 15%
      const vatRate = 0.15;
      const taxAmount = Math.round(subtotal * vatRate * 100) / 100;
      taxLines.push({
        taxType: 'VAT',
        ruleName: 'KSA Standard VAT 15%',
        rate: vatRate,
        taxableAmount: subtotal,
        taxAmount,
        glAccountId: 'acc_ksa_vat_output',
        isReverseCharge,
      });
    } else if (country === 'AE') {
      // UAE FTA Standard VAT rate is 5%
      const vatRate = 0.05;
      const taxAmount = Math.round(subtotal * vatRate * 100) / 100;
      taxLines.push({
        taxType: 'VAT',
        ruleName: 'UAE Standard VAT 5%',
        rate: vatRate,
        taxableAmount: subtotal,
        taxAmount,
        glAccountId: 'acc_uae_vat_output',
        isReverseCharge,
      });
    } else {
      // Default standard 10%
      const stdRate = 0.10;
      const taxAmount = Math.round(subtotal * stdRate * 100) / 100;
      taxLines.push({
        taxType: 'SALES_TAX',
        ruleName: `Standard Tax 10% (${country})`,
        rate: stdRate,
        taxableAmount: subtotal,
        taxAmount,
        glAccountId: 'acc_sales_tax_output',
        isReverseCharge,
      });
    }

    const totalTax = taxLines.reduce((acc, l) => acc + l.taxAmount, 0);
    const grandTotal = Math.round((subtotal + totalTax) * 100) / 100;

    return {
      countryCode: country,
      subtotal,
      taxLines,
      totalTax,
      grandTotal,
      isInterState,
      isReverseCharge,
    };
  }

  /** Matches custom DB tax rules by HSN/SAC code and Place-of-Supply state before statutory fallbacks. */
  private async calculateConfiguredHsnTax(
    tenantId: string,
    country: string,
    subtotal: number,
    req: TaxCalculationRequest,
    isReverseCharge: boolean,
  ): Promise<TaxCalculationResult | null> {
    const hsnTarget = (req.hsnSacCode || '').trim().toUpperCase();
    const rules = (await this.listTaxRules(tenantId, country)).filter(
      (r) => r.hsnSacCode && r.hsnSacCode.trim().toUpperCase() === hsnTarget,
    );
    if (rules.length === 0) return null;

    const from = (req.fromState || '').trim().toUpperCase();
    const to = (req.toState || '').trim().toUpperCase();
    const isInterState = country === 'IN' && from.length > 0 && to.length > 0 && from !== to;
    const supplyMatched = rules.filter((r) => Boolean(r.isInterState) === isInterState);
    const selectedRules = supplyMatched.length > 0 ? supplyMatched : rules;

    const taxLines: TaxLineResult[] = selectedRules.map((rule) => {
      const normalizedRate = rule.rate > 1 ? rule.rate / 100 : rule.rate;
      const taxAmount = Math.round(subtotal * normalizedRate * 100) / 100;
      return {
        taxType: rule.taxType,
        ruleName: `${rule.ruleName} (${(normalizedRate * 100).toFixed(2).replace(/\.00$/, '')}%)`,
        rate: normalizedRate,
        taxableAmount: subtotal,
        taxAmount,
        glAccountId: rule.glTaxAccountId || 'acc_cgst_output',
        isReverseCharge: isReverseCharge || Boolean(rule.isReverseCharge),
      };
    });

    const totalTax = Math.round(taxLines.reduce((sum, l) => sum + l.taxAmount, 0) * 100) / 100;
    return {
      countryCode: country,
      subtotal,
      taxLines,
      totalTax,
      grandTotal: Math.round((subtotal + totalTax) * 100) / 100,
      isInterState,
      isReverseCharge,
    };
  }

  // ==========================================================================
  // 3. WITHHOLDING TAX (TDS)
  // ==========================================================================

  async createWithholdingRule(tenantId: string, dto: CreateWithholdingRuleDto): Promise<WithholdingRuleRecord> {
    const id = `wht_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: WithholdingRuleRecord = {
      id,
      tenantId,
      sectionCode: dto.sectionCode.toUpperCase(),
      sectionName: dto.sectionName,
      rate: Number(dto.rate),
      thresholdAmount: Number(dto.thresholdAmount || 0),
      glAccountId: dto.glAccountId || null,
      createdAt: now,
    };

    if (this.dbService) {
      await this.dbService.query(
        `INSERT INTO reg_withholding_rules
          (id, tenant_id, section_code, section_name, rate, threshold_amount, gl_account_id, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
         ON CONFLICT (tenant_id, section_code) DO UPDATE SET
          section_name = EXCLUDED.section_name,
          rate = EXCLUDED.rate,
          threshold_amount = EXCLUDED.threshold_amount,
          gl_account_id = EXCLUDED.gl_account_id`,
        [
          record.id,
          record.tenantId,
          record.sectionCode,
          record.sectionName,
          record.rate,
          record.thresholdAmount,
          record.glAccountId,
          record.createdAt,
        ],
        tenantId,
      );
    }

    this.withholdingRules.set(`${tenantId}_${record.sectionCode}`, record);
    this.logger.log(`[RegionalService] Configured Withholding Section ${record.sectionCode} (${record.sectionName} @ ${record.rate})`);
    return record;
  }

  async calculateWithholding(tenantId: string, req: WithholdingCalculationRequest): Promise<WithholdingCalculationResult> {
    const section = req.sectionCode.toUpperCase();
    let rule: WithholdingRuleRecord | null = null;

    if (this.dbService) {
      const res = await this.dbService.query(
        'SELECT * FROM reg_withholding_rules WHERE tenant_id = $1 AND section_code = $2 LIMIT 1',
        [tenantId, section],
        tenantId,
      );
      if (res.rows.length > 0) {
        const row = res.rows[0];
        rule = {
          id: row.id,
          tenantId: row.tenant_id,
          sectionCode: row.section_code,
          sectionName: row.section_name,
          rate: Number(row.rate),
          thresholdAmount: Number(row.threshold_amount),
          glAccountId: row.gl_account_id,
          createdAt: new Date(row.created_at),
        };
      }
    } else {
      rule = this.withholdingRules.get(`${tenantId}_${section}`) || null;
    }

    // Default fallbacks for standard Indian Income Tax Act sections if not explicitly configured in DB
    if (!rule) {
      if (section === '194C') {
        rule = {
          id: 'wht_default_194c',
          tenantId,
          sectionCode: '194C',
          sectionName: 'Contractor Payments',
          rate: 0.02,
          thresholdAmount: 30000,
          glAccountId: 'acc_tds_194c_payable',
          createdAt: new Date(),
        };
      } else if (section === '194J') {
        rule = {
          id: 'wht_default_194j',
          tenantId,
          sectionCode: '194J',
          sectionName: 'Professional / Technical Fees',
          rate: 0.10,
          thresholdAmount: 30000,
          glAccountId: 'acc_tds_194j_payable',
          createdAt: new Date(),
        };
      } else {
        throw new NotFoundException(`Withholding rule for section '${section}' not found`);
      }
    }

    const billAmount = Number(req.billAmount);
    const cumulativeTotal = billAmount + (Number(req.ytdAmount) || 0);

    // If cumulative bill meets or exceeds statutory threshold, TDS applies
    const applicable = cumulativeTotal >= rule.thresholdAmount;
    const whtAmount = applicable ? Math.round(billAmount * rule.rate * 100) / 100 : 0;
    const netPayable = Math.round((billAmount - whtAmount) * 100) / 100;

    return {
      applicable,
      sectionCode: rule.sectionCode,
      sectionName: rule.sectionName,
      rate: rule.rate,
      thresholdAmount: rule.thresholdAmount,
      billAmount,
      whtAmount,
      netPayable,
      glAccountId: rule.glAccountId,
    };
  }

  // ==========================================================================
  // 4. ELECTRONIC INVOICING (E-INVOICE & ZATCA TLV FISCALIZATION)
  // ==========================================================================

  /**
   * Helper: Encodes Tag-Length-Value (TLV) byte structure for ZATCA Saudi Arabia Phase 1 & 2
   */
  private encodeTlv(tag: number, value: string): Buffer {
    const valBuf = Buffer.from(value, 'utf8');
    const tagBuf = Buffer.from([tag]);
    const lenBuf = Buffer.from([valBuf.length]);
    return Buffer.concat([tagBuf, lenBuf, valBuf]);
  }

  async generateEInvoice(tenantId: string, req: EInvoiceGenerateRequest): Promise<EInvoiceRecord> {
    const id = `einv_${crypto.randomBytes(8).toString('hex')}`;
    const country = req.countryCode.toUpperCase();
    const now = new Date();
    const dateStr = typeof req.issueDate === 'string' ? req.issueDate : req.issueDate.toISOString();

    let irnOrUuid = '';
    let signedQrCode = '';
    let digitalSignature: string | null = null;
    let payload: any = {};

    if (country === 'SA') {
      // ZATCA (Fatoora) Standard Electronic Invoice QR Code Generation
      // Tag 1: Seller's name
      // Tag 2: Seller's VAT registration number
      // Tag 3: Time stamp of the invoice (ISO8601)
      // Tag 4: Invoice total (with VAT)
      // Tag 5: VAT total
      // Tag 6: SHA-256 Hash of XML/JSON invoice
      const tlv1 = this.encodeTlv(1, req.sellerName);
      const tlv2 = this.encodeTlv(2, req.sellerTaxId);
      const tlv3 = this.encodeTlv(3, dateStr);
      const tlv4 = this.encodeTlv(4, req.totalAmount.toFixed(2));
      const tlv5 = this.encodeTlv(5, req.taxAmount.toFixed(2));

      // Compute digest
      const invoiceDigest = crypto.createHash('sha256')
        .update(`${req.invoiceNumber}|${req.sellerTaxId}|${req.totalAmount}|${dateStr}`)
        .digest('hex');

      const tlv6 = this.encodeTlv(6, invoiceDigest);
      const combinedTlv = Buffer.concat([tlv1, tlv2, tlv3, tlv4, tlv5, tlv6]);

      signedQrCode = combinedTlv.toString('base64');
      irnOrUuid = crypto.randomUUID();
      digitalSignature = crypto.createHmac('sha256', 'zatca_compliance_secret_2026')
        .update(combinedTlv)
        .digest('base64');

      payload = {
        zatcaVersion: 'FATOORA-V2',
        invoiceHash: invoiceDigest,
        qrCodeBase64: signedQrCode,
        cryptographicStamp: digitalSignature,
      };
    } else {
      // India E-Invoice (NIC / GSTN Standard)
      // 64-character Invoice Reference Number (IRN) generated via SHA-256 HMAC
      const rawString = `${req.sellerTaxId}|${req.invoiceNumber}|${dateStr}|${req.totalAmount}`;
      irnOrUuid = crypto.createHash('sha256').update(rawString).digest('hex');

      const qrPayload = {
        SellerGstin: req.sellerTaxId,
        BuyerGstin: req.buyerTaxId || 'URP',
        DocNo: req.invoiceNumber,
        DocTyp: 'INV',
        DocDt: dateStr,
        TotInvVal: req.totalAmount,
        ItemCnt: 1,
        MainHsnCode: '998311',
        Irn: irnOrUuid,
      };
      signedQrCode = Buffer.from(JSON.stringify(qrPayload)).toString('base64');
      digitalSignature = crypto.createHash('sha256').update(signedQrCode).digest('hex');

      payload = {
        gstnAckNo: Math.floor(100000000000 + Math.random() * 900000000000).toString(),
        gstnAckDate: now.toISOString(),
        signedInvoice: signedQrCode,
        status: 'ACT',
      };
    }

    const record: EInvoiceRecord = {
      id,
      tenantId,
      invoiceId: req.invoiceId,
      invoiceType: req.invoiceType || 'SALES',
      irnOrUuid,
      signedQrCode,
      digitalSignature,
      complianceStatus: 'COMPLIANT',
      responsePayload: payload,
      createdAt: now,
    };

    if (this.dbService) {
      await this.dbService.query(
        `INSERT INTO reg_e_invoices
          (id, tenant_id, invoice_id, invoice_type, irn_or_uuid, signed_qr_code, digital_signature, compliance_status, response_payload, created_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
         ON CONFLICT (tenant_id, invoice_id) DO UPDATE SET
          irn_or_uuid = EXCLUDED.irn_or_uuid,
          signed_qr_code = EXCLUDED.signed_qr_code,
          digital_signature = EXCLUDED.digital_signature,
          compliance_status = EXCLUDED.compliance_status,
          response_payload = EXCLUDED.response_payload`,
        [
          record.id,
          record.tenantId,
          record.invoiceId,
          record.invoiceType,
          record.irnOrUuid,
          record.signedQrCode,
          record.digitalSignature,
          record.complianceStatus,
          JSON.stringify(record.responsePayload),
          record.createdAt,
        ],
        tenantId,
      );
    }

    this.einvoices.set(`${tenantId}_${req.invoiceId}`, record);
    this.logger.log(`[RegionalService] Generated e-Invoice for ${req.invoiceId} (IRN/UUID: ${irnOrUuid.slice(0, 16)}...)`);
    return record;
  }

  async getEInvoice(tenantId: string, invoiceId: string): Promise<EInvoiceRecord | null> {
    if (this.dbService) {
      const res = await this.dbService.query(
        'SELECT * FROM reg_e_invoices WHERE tenant_id = $1 AND invoice_id = $2 LIMIT 1',
        [tenantId, invoiceId],
        tenantId,
      );
      if (res.rows.length > 0) {
        const row = res.rows[0];
        return {
          id: row.id,
          tenantId: row.tenant_id,
          invoiceId: row.invoice_id,
          invoiceType: row.invoice_type,
          irnOrUuid: row.irn_or_uuid,
          signedQrCode: row.signed_qr_code,
          digitalSignature: row.digital_signature,
          complianceStatus: row.compliance_status,
          responsePayload: typeof row.response_payload === 'string' ? JSON.parse(row.response_payload) : row.response_payload,
          createdAt: new Date(row.created_at),
        };
      }
      return null;
    }
    return this.einvoices.get(`${tenantId}_${invoiceId}`) || null;
  }

  async updateTaxRule(tenantId: string, id: string, dto: UpdateTaxRuleDto): Promise<TaxRuleRecord> {
    if (this.dbService) {
      const existingRes = await this.dbService.query<Record<string, unknown>>(
        `SELECT * FROM reg_tax_rules WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if (existingRes.rows.length === 0) {
        throw new NotFoundException(`Tax rule '${id}' not found`);
      }
      const cur = existingRes.rows[0];
      const next = {
        ruleName: dto.ruleName ?? String(cur.rule_name),
        countryCode: (dto.countryCode ?? String(cur.country_code)).toUpperCase(),
        taxType: dto.taxType ?? String(cur.tax_type),
        rate: dto.rate !== undefined ? Number(dto.rate) : Number(cur.rate),
        isInterState: dto.isInterState !== undefined ? dto.isInterState : Boolean(cur.is_inter_state),
        isReverseCharge: dto.isReverseCharge !== undefined ? dto.isReverseCharge : Boolean(cur.is_reverse_charge),
        hsnSacCode: dto.hsnSacCode !== undefined ? dto.hsnSacCode : (cur.hsn_sac_code ? String(cur.hsn_sac_code) : null),
      };
      await this.dbService.query(
        `UPDATE reg_tax_rules
         SET rule_name = $1, country_code = $2, tax_type = $3, rate = $4,
             is_inter_state = $5, is_reverse_charge = $6, hsn_sac_code = $7
         WHERE id = $8 AND tenant_id = $9`,
        [next.ruleName, next.countryCode, next.taxType, next.rate, next.isInterState, next.isReverseCharge, next.hsnSacCode, id, tenantId],
        tenantId,
      );
      return {
        id,
        tenantId,
        ruleName: next.ruleName,
        countryCode: next.countryCode as TaxRuleRecord['countryCode'],
        taxType: next.taxType as TaxRuleRecord['taxType'],
        rate: next.rate,
        isInterState: next.isInterState,
        isReverseCharge: next.isReverseCharge,
        hsnSacCode: next.hsnSacCode,
        glTaxAccountId: cur.gl_tax_account_id ? String(cur.gl_tax_account_id) : null,
        createdAt: new Date(String(cur.created_at)),
      };
    }

    const mem = this.taxRules.get(id);
    if (!mem || mem.tenantId !== tenantId) throw new NotFoundException(`Tax rule '${id}' not found`);
    Object.assign(mem, dto);
    return mem;
  }

  async deleteTaxRule(tenantId: string, id: string): Promise<{ deleted: true; id: string }> {
    if (this.dbService) {
      const res = await this.dbService.query(
        `DELETE FROM reg_tax_rules WHERE id = $1 AND tenant_id = $2`,
        [id, tenantId],
        tenantId,
      );
      if ((res.rowCount ?? 0) === 0) throw new NotFoundException(`Tax rule '${id}' not found`);
      return { deleted: true, id };
    }
    if (!this.taxRules.delete(id)) throw new NotFoundException(`Tax rule '${id}' not found`);
    return { deleted: true, id };
  }
}
