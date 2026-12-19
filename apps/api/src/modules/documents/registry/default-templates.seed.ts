/**
 * @fileoverview Default Enterprise Print Templates (Module 25)
 * @module modules/documents/registry/default-templates.seed
 */

import type { DocumentCategory, PaperConfig } from '@elovira/contracts';

export interface SystemTemplateSeedSpec {
  code: string;
  name: string;
  documentType: string;
  category: DocumentCategory;
  description: string;
  defaultPaperPreset: string;
  paperConfig: PaperConfig;
  content: string;
  headerTemplate?: string;
  footerTemplate?: string;
}

const A4_DEFAULT: PaperConfig = {
  presetCode: 'A4',
  widthMm: 210,
  heightMm: 297,
  displayUnit: 'mm',
  orientation: 'portrait',
  marginsMm: { top: 12, bottom: 12, left: 12, right: 12 },
  isThermal: false,
};

const A5_DEFAULT: PaperConfig = {
  presetCode: 'A5',
  widthMm: 148,
  heightMm: 210,
  displayUnit: 'mm',
  orientation: 'portrait',
  marginsMm: { top: 10, bottom: 10, left: 10, right: 10 },
  isThermal: false,
};

const THERMAL_80_DEFAULT: PaperConfig = {
  presetCode: 'THERMAL_80MM',
  widthMm: 80,
  heightMm: 260,
  displayUnit: 'mm',
  orientation: 'portrait',
  marginsMm: { top: 4, bottom: 4, left: 4, right: 4 },
  isThermal: true,
};

export const SYSTEM_DEFAULT_TEMPLATES: readonly SystemTemplateSeedSpec[] = [
  {
    code: 'CLINICAL_INVOICE',
    name: 'Standard Clinic Tax Invoice (A4)',
    documentType: 'clinical_invoice',
    category: 'financial',
    description: 'Enterprise itemized tax invoice with GST/VAT breakdown, payments, and balance summary',
    defaultPaperPreset: 'A4',
    paperConfig: A4_DEFAULT,
    content: `
      <div class="no-break" style="display:flex;justify-content:space-between;margin-bottom:14px;">
        <div>
          <h2 style="margin:0 0 4px 0;font-size:16px;">Tax Invoice #{{invoiceNumber}}</h2>
          <div style="font-size:11px;color:#475569;">Date: {{formatDate document.date}} · Status: <span class="badge">{{status}}</span></div>
        </div>
        <div style="text-align:right;font-size:11px;">
          <div><strong>Patient:</strong> {{default patient.name "Walk-in Patient"}}</div>
          {{#if patient.mrn}}<div><strong>MRN:</strong> {{patient.mrn}}</div>{{/if}}
          {{#if patient.phone}}<div><strong>Phone:</strong> {{patient.phone}}</div>{{/if}}
        </div>
      </div>
      <table>
        <thead>
          <tr><th>Description</th><th>Type</th><th class="text-right">Qty</th><th class="text-right">Unit Price</th><th class="text-right">Amount</th></tr>
        </thead>
        <tbody>
          {{#each items}}
          <tr>
            <td>{{description}}</td>
            <td>{{default itemType "Service"}}</td>
            <td class="text-right">{{quantity}}</td>
            <td class="text-right">{{formatCurrency unitPrice}}</td>
            <td class="text-right">{{formatCurrency amount}}</td>
          </tr>
          {{else}}
          <tr><td colspan="5" style="text-align:center;color:#64748b;">No line items recorded</td></tr>
          {{/each}}
        </tbody>
      </table>
      <div class="no-break" style="margin-top:14px;display:flex;justify-content:flex-end;">
        <table style="width:280px;margin:0;">
          <tr><td>Subtotal</td><td class="text-right">{{formatCurrency subtotal}}</td></tr>
          {{#if discountAmount}}<tr><td>Discount</td><td class="text-right">-{{formatCurrency discountAmount}}</td></tr>{{/if}}
          <tr><td>Tax / GST</td><td class="text-right">{{formatCurrency taxAmount}}</td></tr>
          <tr><th>Total Payable</th><th class="text-right">{{formatCurrency totalAmount}}</th></tr>
          <tr><td>Paid</td><td class="text-right">{{formatCurrency paidAmount}}</td></tr>
          <tr><td><strong>Balance Due</strong></td><td class="text-right"><strong>{{formatCurrency balanceAmount}}</strong></td></tr>
        </table>
      </div>
      {{#if document.notes}}<p style="margin-top:12px;font-size:11px;color:#475569;"><strong>Terms & Notes:</strong> {{document.notes}}</p>{{/if}}
    `,
  },
  {
    code: 'THERMAL_RECEIPT_80MM',
    name: 'POS Thermal Payment Receipt (80mm)',
    documentType: 'payment_receipt',
    category: 'financial',
    description: 'Compact 80mm thermal slip for front-desk & pharmacy point-of-sale counter receipts',
    defaultPaperPreset: 'THERMAL_80MM',
    paperConfig: THERMAL_80_DEFAULT,
    content: `
      <div style="text-align:center;margin-bottom:8px;">
        <div style="font-weight:700;font-size:12px;">PAYMENT RECEIPT</div>
        <div>#{{default receiptNumber invoiceNumber}} · {{formatDate document.date}}</div>
      </div>
      <div style="border-top:1px dashed #94a3b8;border-bottom:1px dashed #94a3b8;padding:4px 0;margin-bottom:6px;">
        <div>Patient: {{default patient.name patientName}}</div>
        {{#if patient.mrn}}<div>MRN: {{patient.mrn}}</div>{{/if}}
      </div>
      <table>
        <thead><tr><th>Item</th><th class="text-right">Qty</th><th class="text-right">Amt</th></tr></thead>
        <tbody>
          {{#each items}}
          <tr><td>{{description}}</td><td class="text-right">{{quantity}}</td><td class="text-right">{{formatCurrency amount}}</td></tr>
          {{/each}}
        </tbody>
      </table>
      <div style="border-top:1px dashed #94a3b8;padding-top:6px;margin-top:6px;">
        <div style="display:flex;justify-content:space-between;"><span>Total</span><strong>{{formatCurrency totalAmount}}</strong></div>
        <div style="display:flex;justify-content:space-between;"><span>Paid</span><span>{{formatCurrency paidAmount}}</span></div>
        <div style="display:flex;justify-content:space-between;"><span>Balance</span><span>{{formatCurrency balanceAmount}}</span></div>
      </div>
    `,
  },
  {
    code: 'CLINICAL_RX',
    name: 'Outpatient Clinical Prescription (A5)',
    documentType: 'clinical_prescription',
    category: 'clinical',
    description: 'A5 clinical prescription pad with patient demographics, prescriber, dosage instructions & Rx symbol',
    defaultPaperPreset: 'A5',
    paperConfig: A5_DEFAULT,
    content: `
      <div class="no-break" style="display:flex;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;padding:8px 10px;border-radius:4px;margin-bottom:12px;">
        <div>
          <div><strong>Patient:</strong> {{default patient.name "Patient"}}</div>
          {{#if patient.mrn}}<div style="font-size:10.5px;">MRN: {{patient.mrn}}</div>{{/if}}
        </div>
        <div style="text-align:right;font-size:10.5px;">
          <div><strong>Rx #:</strong> {{prescriptionNumber}}</div>
          <div><strong>Date:</strong> {{formatDate document.date}}</div>
          {{#if doctor.name}}<div><strong>Prescriber:</strong> {{doctor.name}}</div>{{/if}}
        </div>
      </div>
      <div style="font-size:18px;font-weight:700;color:var(--doc-primary);margin-bottom:6px;">&#8478; Medications</div>
      <table>
        <thead><tr><th>#</th><th>Medication</th><th>Dosage</th><th>Frequency</th><th>Duration</th><th class="text-right">Qty</th></tr></thead>
        <tbody>
          {{#each items}}
          <tr>
            <td>{{@index}}</td>
            <td><strong>{{medicationName}}</strong>{{#if instructions}}<div style="font-size:10px;color:#475569;">{{instructions}}</div>{{/if}}</td>
            <td>{{dosage}}</td>
            <td>{{frequency}}</td>
            <td>{{durationDays}} days</td>
            <td class="text-right">{{quantity}}</td>
          </tr>
          {{else}}
          <tr><td colspan="6">No medications ordered</td></tr>
          {{/each}}
        </tbody>
      </table>
      {{#if document.notes}}<div style="margin-top:10px;font-size:10.5px;"><strong>Clinical Advice:</strong> {{document.notes}}</div>{{/if}}
    `,
  },
  {
    code: 'CLINICAL_LAB_REPORT',
    name: 'Diagnostic Laboratory Result Report (A4)',
    documentType: 'clinical_lab_report',
    category: 'clinical',
    description: 'Verified laboratory diagnostics report with reference intervals, flags, and pathologist sign-off',
    defaultPaperPreset: 'A4',
    paperConfig: A4_DEFAULT,
    content: `
      <div class="no-break" style="display:flex;justify-content:space-between;background:#f8fafc;border:1px solid #e2e8f0;padding:10px;border-radius:4px;margin-bottom:14px;">
        <div>
          <div><strong>Patient:</strong> {{default patient.name patientId}}</div>
          {{#if patient.mrn}}<div>MRN: {{patient.mrn}}</div>{{/if}}
          {{#if testName}}<div><strong>Panel / Test:</strong> {{testName}}</div>{{/if}}
        </div>
        <div style="text-align:right;">
          <div><strong>Order #:</strong> {{orderNumber}}</div>
          <div><strong>Status:</strong> <span class="badge">{{default status "FINAL"}}</span></div>
          <div><strong>Reported:</strong> {{formatDate document.date}}</div>
        </div>
      </div>
      <table>
        <thead><tr><th>Investigation / Parameter</th><th>Observed Result</th><th>Interpretation</th><th>Reference Range</th></tr></thead>
        <tbody>
          <tr>
            <td><strong>{{default testName orderNumber}}</strong></td>
            <td><strong>{{default resultValue "PENDING"}}</strong></td>
            <td>{{default resultInterpretation "Normal"}}</td>
            <td>{{default referenceRange "Lab Standard"}}</td>
          </tr>
        </tbody>
      </table>
      {{#if document.notes}}<p style="margin-top:12px;font-size:11px;"><strong>Pathologist Notes:</strong> {{document.notes}}</p>{{/if}}
    `,
  },
  {
    code: 'QUEUE_TOKEN_SLIP',
    name: 'OPD Check-In Queue Token (58mm)',
    documentType: 'queue_token_slip',
    category: 'patient',
    description: 'Compact 58mm thermal ticket generated on patient check-in and kiosk arrival',
    defaultPaperPreset: 'THERMAL_58MM',
    paperConfig: {
      presetCode: 'THERMAL_58MM',
      widthMm: 58,
      heightMm: 120,
      displayUnit: 'mm',
      orientation: 'portrait',
      marginsMm: { top: 3, bottom: 3, left: 3, right: 3 },
      isThermal: true,
    },
    content: `
      <div style="text-align:center;padding:8px 0;">
        <div style="font-size:10px;text-transform:uppercase;letter-spacing:1px;">OPD Queue Token</div>
        <div style="font-size:28px;font-weight:800;margin:6px 0;color:var(--doc-primary);">{{tokenNumber}}</div>
        <div><strong>Patient:</strong> {{patient.name}}</div>
        {{#if doctor.name}}<div>Doctor: {{doctor.name}}</div>{{/if}}
        {{#if department}}<div>Dept: {{department}}</div>{{/if}}
        <div style="margin-top:6px;font-size:9.5px;color:#475569;">Issued: {{formatDate document.date}}</div>
      </div>
    `,
  },
  {
    code: 'PATIENT_SUMMARY',
    name: 'Patient Demographic & Visit Summary (A4)',
    documentType: 'patient_visit_summary',
    category: 'patient',
    description: 'Comprehensive outpatient registration sheet and clinical summary',
    defaultPaperPreset: 'A4',
    paperConfig: A4_DEFAULT,
    content: `
      <h2 style="margin:0 0 10px 0;">Patient Clinical Summary</h2>
      <table class="no-break">
        <tr><th>Full Name</th><td>{{patient.name}}</td><th>MRN</th><td>{{patient.mrn}}</td></tr>
        <tr><th>Gender / DOB</th><td>{{patient.gender}} · {{patient.dob}}</td><th>Phone</th><td>{{patient.phone}}</td></tr>
        <tr><th>Email</th><td>{{patient.email}}</td><th>City</th><td>{{patient.city}}</td></tr>
      </table>
      {{#if items}}
      <h3 style="margin:14px 0 6px 0;">Recent Visits & Observations</h3>
      <table>
        <thead><tr><th>Date</th><th>Encounter / Note</th><th>Clinician</th><th>Status</th></tr></thead>
        <tbody>
          {{#each items}}
          <tr><td>{{date}}</td><td>{{summary}}</td><td>{{clinician}}</td><td>{{status}}</td></tr>
          {{/each}}
        </tbody>
      </table>
      {{/if}}
    `,
  },
  {
    code: 'GENERIC_REPORT_TABLE',
    name: 'Enterprise Operational & Financial Report (A4 Landscape)',
    documentType: 'financial_statement',
    category: 'management',
    description: 'Reusable tabular analytical report with repeated headers across multiple pages',
    defaultPaperPreset: 'A4',
    paperConfig: { ...A4_DEFAULT, orientation: 'landscape' },
    content: `
      <div style="display:flex;justify-content:space-between;align-items:baseline;margin-bottom:10px;">
        <h2 style="margin:0;">{{document.title}}</h2>
        <span style="font-size:10.5px;color:#475569;">Generated: {{formatDate document.date}} · Rows: {{document.rowCount}}</span>
      </div>
      <table>
        <thead>
          <tr>{{#each headers}}<th>{{this}}</th>{{/each}}</tr>
        </thead>
        <tbody>
          {{#each rows}}
          <tr>{{#each this}}<td>{{this}}</td>{{/each}}</tr>
          {{else}}
          <tr><td colspan="12" style="text-align:center;color:#64748b;">No records matched active filters</td></tr>
          {{/each}}
        </tbody>
      </table>
    `,
  },
];
