/**
 * @fileoverview Financial Accounting, General Ledger & Insurance Claims PostgreSQL Repository
 * @module apps/clinic/repositories/financial.repository
 */

import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../../../infrastructure/database/database.service';

export interface PaymentTransactionRow {
  id: string;
  payment_number: string;
  invoice_id: string;
  invoice_number: string;
  patient_id: string;
  patient_name: string;
  patient_email: string | null;
  amount: string | number;
  payment_method: string;
  payment_date: string;
  transaction_reference: string | null;
  receipt_number: string | null;
  notes: string | null;
}

export interface InsuranceClaimRow {
  id: string;
  claim_control_number: string;
  patient_id: string;
  patient_name: string;
  insurer_name: string;
  tpa_provider: string;
  policy_number: string;
  invoice_number: string;
  total_claimed_amount: string | number;
  adjudicated_amount: string | number;
  settlement_status: string;
  denial_reason_code: string;
  clinical_notes: string | null;
  created_at: string;
}

@Injectable()
export class FinancialRepository {
  constructor(private readonly dbService: DatabaseService) {}

  /** Computes authentic PostgreSQL Profit & Loss statement with zero synthetic fallbacks. */
  async getProfitAndLoss(tenantId: string, fiscalYear = '2026') {
    const [revRes, itemRes, expRes, expCatRes, payrollRes] = await Promise.all([
      this.dbService.query<{ total_revenue: string; paid_revenue: string }>(
        `SELECT COALESCE(SUM(total_amount), 0) AS total_revenue,
                COALESCE(SUM(paid_amount), 0) AS paid_revenue
         FROM cln_invoices
         WHERE tenant_id = $1 AND EXTRACT(YEAR FROM created_at)::text = $2`,
        [tenantId, fiscalYear],
        tenantId,
      ),
      this.dbService.query<{ item_type: string; sum_amount: string }>(
        `SELECT ii.item_type, COALESCE(SUM(ii.amount), 0) AS sum_amount
         FROM cln_invoice_items ii
         JOIN cln_invoices i ON i.id = ii.invoice_id
         WHERE i.tenant_id = $1 AND EXTRACT(YEAR FROM i.created_at)::text = $2
         GROUP BY ii.item_type`,
        [tenantId, fiscalYear],
        tenantId,
      ),
      this.dbService.query<{ total_expenses: string }>(
        `SELECT COALESCE(SUM(total_amount), 0) AS total_expenses
         FROM his_expense_claims
         WHERE tenant_id = $1 AND EXTRACT(YEAR FROM created_at)::text = $2`,
        [tenantId, fiscalYear],
        tenantId,
      ),
      this.dbService.query<{ category: string; sum_amount: string }>(
        `SELECT category, COALESCE(SUM(total_amount), 0) AS sum_amount
         FROM his_expense_claims
         WHERE tenant_id = $1 AND EXTRACT(YEAR FROM created_at)::text = $2
         GROUP BY category`,
        [tenantId, fiscalYear],
        tenantId,
      ),
      this.dbService.query<{ total_payroll: string }>(
        `SELECT COALESCE(SUM(net_pay), 0) AS total_payroll
         FROM hr_salary_slips
         WHERE tenant_id = $1 AND EXTRACT(YEAR FROM created_at)::text = $2`,
        [tenantId, fiscalYear],
        tenantId,
      ),
    ]);

    const totalIncome = parseFloat(revRes.rows[0]?.total_revenue || '0');
    const operationalExpenses = parseFloat(expRes.rows[0]?.total_expenses || '0');
    const payrollExpenses = parseFloat(payrollRes.rows[0]?.total_payroll || '0');
    const totalExpenses = Math.round((operationalExpenses + payrollExpenses) * 100) / 100;
    const netProfit = Math.round((totalIncome - totalExpenses) * 100) / 100;
    const profitMargin = totalIncome > 0 ? Math.round((netProfit / totalIncome) * 1000) / 10 : 0;

    const revMap = new Map(itemRes.rows.map((r) => [r.item_type, parseFloat(r.sum_amount || '0')]));
    const expMap = new Map(expCatRes.rows.map((r) => [r.category, parseFloat(r.sum_amount || '0')]));

    const kpis = [
      { title: 'Total Income', amount: `$${totalIncome.toLocaleString('en-US')}`, trendPercentage: `${totalIncome > 0 ? '+' : ''}FY ${fiscalYear}`, isPositive: true, colorScheme: 'primary' },
      { title: 'Total Expenses', amount: `$${totalExpenses.toLocaleString('en-US')}`, trendPercentage: 'Live Ledger', isPositive: true, colorScheme: 'success' },
      { title: 'Net Profit', amount: `$${netProfit.toLocaleString('en-US')}`, trendPercentage: `${profitMargin}%`, isPositive: netProfit >= 0, colorScheme: 'warning' },
      { title: 'Profit Margin (%)', amount: `${profitMargin}%`, trendPercentage: netProfit >= 0 ? 'Surplus' : 'Deficit', isPositive: profitMargin >= 15, colorScheme: 'danger' },
    ];

    const rows = [
      { id: 'inc-header', title: 'Income', type: 'header' },
      { id: 'inc-consultation', title: 'Consultation Fees', type: 'item', amount: revMap.get('CONSULTATION') || 0 },
      { id: 'inc-lab', title: 'Diagnostic Lab Revenue', type: 'item', amount: revMap.get('LAB') || 0 },
      { id: 'inc-pharmacy', title: 'Pharmacy Dispensary Sales', type: 'item', amount: revMap.get('PHARMACY') || 0 },
      { id: 'inc-gross', title: 'Gross Revenue', type: 'subtotal', amount: totalIncome },
      { id: 'exp-header', title: 'Expenses', type: 'header' },
      { id: 'exp-payroll', title: 'Clinical Staff & Physician Payroll', type: 'item', amount: payrollExpenses },
      { id: 'exp-supplies', title: 'Medical & Surgical Consumables', type: 'item', amount: expMap.get('CONSUMABLES') || 0 },
      { id: 'exp-lab', title: 'Laboratory Reagents', type: 'item', amount: expMap.get('LABORATORY') || 0 },
      { id: 'exp-facilities', title: 'Facility Utilities & Other Claims', type: 'item', amount: Math.max(0, operationalExpenses - (expMap.get('CONSUMABLES') || 0) - (expMap.get('LABORATORY') || 0)) },
      { id: 'exp-total', title: 'Total Expenses', type: 'subtotal', amount: totalExpenses },
      { id: 'net-income', title: 'Net Income', type: 'total', amount: netProfit },
    ];

    return { kpis, rows, fiscalYear };
  }

  /** Retrieves real operational expense claims and computed category KPIs. */
  async getExpenseReport(tenantId: string) {
    const [claimsRes, payrollRes] = await Promise.all([
      this.dbService.query<Record<string, unknown>>(
        `SELECT id, claim_number, claimant_name, department, category, total_amount, status, created_at
         FROM his_expense_claims WHERE tenant_id = $1 ORDER BY created_at DESC`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ total_payroll: string }>(
        `SELECT COALESCE(SUM(net_pay), 0) AS total_payroll FROM hr_salary_slips WHERE tenant_id = $1`,
        [tenantId],
        tenantId,
      ),
    ]);

    const statusMap: Record<string, string> = { APPROVED: 'Approved', SUBMITTED: 'Pending', DISBURSED: 'Approved', REJECTED: 'Rejected' };
    const items = claimsRes.rows.map((r) => ({
      id: String(r.id),
      expenseName: `${String(r.department)} ${String(r.category).replace('_', ' ')}`,
      category: String(r.category).charAt(0) + String(r.category).slice(1).toLowerCase(),
      amount: parseFloat(String(r.total_amount || 0)),
      date: new Date(String(r.created_at)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      purchasedBy: String(r.claimant_name),
      status: statusMap[String(r.status)] || 'Pending',
      paymentMethod: 'Bank Transfer',
    }));

    const claimsTotal = items.reduce((acc, curr) => acc + curr.amount, 0);
    const payrollTotal = parseFloat(payrollRes.rows[0]?.total_payroll || '0');
    const labTotal = items.filter((i) => i.category === 'Laboratory').reduce((a, c) => a + c.amount, 0);
    const suppliesTotal = items.filter((i) => i.category === 'Consumables').reduce((a, c) => a + c.amount, 0);

    return {
      items,
      kpis: [
        { title: 'Total Expenses', amount: `$${(claimsTotal + payrollTotal).toLocaleString('en-US')}`, trendPercentage: `${items.length} claims`, isPositive: true, colorScheme: 'primary' },
        { title: 'Staff Salaries', amount: `$${payrollTotal.toLocaleString('en-US')}`, trendPercentage: 'Payroll', isPositive: true, colorScheme: 'warning' },
        { title: 'Consumables', amount: `$${suppliesTotal.toLocaleString('en-US')}`, trendPercentage: 'Inventory', isPositive: true, colorScheme: 'success' },
        { title: 'Lab Reagents', amount: `$${labTotal.toLocaleString('en-US')}`, trendPercentage: 'Diagnostics', isPositive: true, colorScheme: 'danger' },
      ],
    };
  }

  /** Retrieves clinical revenue invoices and computed breakdown KPIs. */
  async getIncomeReport(tenantId: string) {
    const [invRes, itemRes] = await Promise.all([
      this.dbService.query<Record<string, unknown>>(
        `SELECT i.id, i.invoice_number, i.total_amount, i.paid_amount, i.status, i.created_at, p.first_name, p.last_name
         FROM cln_invoices i JOIN cln_patients p ON p.id = i.patient_id
         WHERE i.tenant_id = $1 ORDER BY i.created_at DESC`,
        [tenantId],
        tenantId,
      ),
      this.dbService.query<{ item_type: string; sum_amount: string }>(
        `SELECT item_type, COALESCE(SUM(amount), 0) AS sum_amount FROM cln_invoice_items WHERE tenant_id = $1 GROUP BY item_type`,
        [tenantId],
        tenantId,
      ),
    ]);

    const items = invRes.rows.map((r) => ({
      id: String(r.id),
      incomeSource: `Clinical Invoice - ${String(r.invoice_number)}`,
      amount: parseFloat(String(r.total_amount || 0)),
      date: new Date(String(r.created_at)).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      receivedFrom: `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim(),
      paymentMethod: r.status === 'PAID' ? 'Settled' : 'Receivable',
      status: r.status === 'PAID' ? 'Received' : 'Pending',
    }));

    const totalIncome = items.reduce((acc, curr) => acc + curr.amount, 0);
    const byType = new Map(itemRes.rows.map((r) => [r.item_type, parseFloat(r.sum_amount || '0')]));
    const consultAmt = byType.get('CONSULTATION') || 0;
    const labAmt = byType.get('LAB') || 0;
    const pharmAmt = byType.get('PHARMACY') || 0;
    const pct = (part: number) => (totalIncome > 0 ? Math.round((part / totalIncome) * 100) : 0);

    return {
      items,
      kpis: [
        { title: 'Total Revenue', amount: `$${totalIncome.toLocaleString('en-US')}`, progress: totalIncome > 0 ? 100 : 0, trendPercentage: `${items.length} invoices`, isPositive: true, colorScheme: 'primary' },
        { title: 'Consultation Fees', amount: `$${consultAmt.toLocaleString('en-US')}`, progress: pct(consultAmt), trendPercentage: `${pct(consultAmt)}%`, isPositive: true, colorScheme: 'success' },
        { title: 'Diagnostic Lab', amount: `$${labAmt.toLocaleString('en-US')}`, progress: pct(labAmt), trendPercentage: `${pct(labAmt)}%`, isPositive: true, colorScheme: 'warning' },
        { title: 'Dispensary Sales', amount: `$${pharmAmt.toLocaleString('en-US')}`, progress: pct(pharmAmt), trendPercentage: `${pct(pharmAmt)}%`, isPositive: true, colorScheme: 'danger' },
      ],
    };
  }

  /** Retrieves settled payment ledger rows. */
  async listTransactions(tenantId: string) {
    const res = await this.dbService.query<PaymentTransactionRow>(
      `SELECT p.id, p.payment_number, p.invoice_id, i.invoice_number,
              pt.id AS patient_id, pt.first_name || ' ' || pt.last_name AS patient_name, pt.email AS patient_email,
              p.amount, p.payment_method, p.payment_date, p.transaction_reference, p.receipt_number, p.notes
       FROM cln_invoice_payments p
       JOIN cln_invoices i ON i.id = p.invoice_id
       JOIN cln_patients pt ON pt.id = i.patient_id
       WHERE p.tenant_id = $1 ORDER BY p.payment_date DESC`,
      [tenantId],
      tenantId,
    );

    const methodMap: Record<string, string> = { CREDIT_CARD: 'Credit Card', DEBIT_CARD: 'Debit Card', CASH: 'Cash', UPI: 'UPI', INSURANCE: 'Bank Transfer' };
    return res.rows.map((r) => ({
      id: r.id,
      transactionId: `#${r.payment_number}`,
      patient: { id: r.patient_id, name: r.patient_name, avatar: '', email: r.patient_email || '' },
      description: r.notes || `Settlement for Invoice #${r.invoice_number}`,
      paidDate: new Date(r.payment_date).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      paymentMethod: methodMap[r.payment_method] || r.payment_method,
      amount: parseFloat(String(r.amount || 0)),
      status: 'Completed',
    }));
  }

  /** Retrieves insurance claims and overview metrics. */
  async listInsuranceClaims(tenantId: string) {
    const res = await this.dbService.query<InsuranceClaimRow>(
      `SELECT c.id, c.claim_control_number, c.patient_id, p.first_name || ' ' || p.last_name AS patient_name,
              c.tpa_provider AS insurer_name, pre.policy_number, i.invoice_number, c.total_claimed_amount,
              c.adjudicated_amount, c.settlement_status, c.denial_reason_code, pre.clinical_notes, c.created_at
       FROM his_insurance_claims c
       JOIN his_tpa_pre_authorizations pre ON pre.id = c.pre_auth_id
       JOIN cln_patients p ON p.id = c.patient_id
       JOIN cln_invoices i ON i.id = c.invoice_id
       WHERE c.tenant_id = $1 ORDER BY c.created_at DESC`,
      [tenantId],
      tenantId,
    );

    const items = res.rows.map((r) => ({
      id: r.id,
      claimNumber: `#${r.claim_control_number}`,
      patient: { id: r.patient_id, name: r.patient_name, avatar: '' },
      insurer: r.insurer_name,
      policyNumber: r.policy_number,
      relatedInvoice: `#${r.invoice_number}`,
      amount: parseFloat(String(r.total_claimed_amount || 0)),
      submittedOn: new Date(r.created_at).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: r.settlement_status,
      diagnosis: r.clinical_notes || 'Clinical Diagnosis',
    }));

    return {
      items,
      overview: {
        submitted: items.filter((c) => c.status === 'Submitted').length,
        underReview: items.filter((c) => c.status === 'Under Review').length,
        approved: items.filter((c) => c.status === 'Approved').length,
        rejected: items.filter((c) => c.status === 'Rejected').length,
        total: items.length,
      },
    };
  }
}
