/**
 * @fileoverview Remaining Exact-Match Indexed SQL Resolvers (Diagnostics, Finance, Directory, Ops)
 * @module modules/search/universal-lookup-secondary.specs
 */

import type { GlobalSearchEntityType } from '@elovira/contracts';
import { formatHumanLabel, formatShortDate } from './global-search-scoring.helper';
import type { LookupResolverSpec } from './universal-lookup.specs';

export const SECONDARY_LOOKUP_SPECS: Readonly<Partial<Record<GlobalSearchEntityType, LookupResolverSpec>>> = {
  radiology_order: {
    entityType: 'radiology_order',
    requiredPermissions: ['clinic:radiology:read', 'clinic:lab:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, order_number, accession_number, patient_name, patient_mrn, modality, procedure_name, status, updated_at
         FROM his_radiology_orders
         WHERE tenant_id = $1 AND (LOWER(order_number) = LOWER($2) OR LOWER(accession_number) = LOWER($2)) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.order_number || r.id);
      return {
        id: String(r.id),
        entityType: 'radiology_order',
        category: 'clinical',
        title: `${String(r.procedure_name)} — ${String(r.patient_name)}`,
        subtitle: `${formatHumanLabel(String(r.modality || 'Imaging'))} • Accession ${String(r.accession_number || '—')}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Ordered')),
        metadata: [{ label: 'MRN', value: String(r.patient_mrn || '—') }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/clinical/imaging-radiology?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_rad', label: 'Open Imaging', href: `/clinical/imaging-radiology?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  payment: {
    entityType: 'payment',
    requiredPermissions: ['clinic:finance:read', 'clinic:invoices:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT pay.id, pay.receipt_number, pay.invoice_id, pay.amount, pay.payment_method, pay.is_refund, pay.payment_date,
                inv.invoice_number, p.first_name, p.last_name
         FROM cln_invoice_payments pay
         JOIN cln_invoices inv ON inv.id = pay.invoice_id
         LEFT JOIN cln_patients p ON p.id = inv.patient_id
         WHERE pay.tenant_id = $1 AND LOWER(pay.receipt_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.receipt_number || r.id);
      const patient = `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim() || 'Patient';
      return {
        id: String(r.id),
        entityType: 'payment',
        category: 'finance',
        title: `${r.is_refund ? 'Refund' : 'Payment'} ${num} — ${patient}`,
        subtitle: `${formatHumanLabel(String(r.payment_method || 'Cash'))} • $${Number(r.amount || 0).toFixed(2)}`,
        code: num,
        status: r.is_refund ? 'Refunded' : 'Paid',
        metadata: [{ label: 'Invoice', value: String(r.invoice_number || '—') }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/finance-accounts/payments?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_pay', label: 'Payments Ledger', href: `/finance-accounts/payments?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.payment_date)).toISOString(),
      };
    },
  },

  transaction: {
    entityType: 'transaction',
    requiredPermissions: ['clinic:finance:read', 'clinic:invoices:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, receipt_number, transaction_reference, amount, tender_type, created_at
         FROM his_payment_transactions
         WHERE tenant_id = $1 AND (LOWER(transaction_reference) = LOWER($2) OR LOWER(receipt_number) = LOWER($2)) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.transaction_reference || r.receipt_number || r.id);
      return {
        id: String(r.id),
        entityType: 'transaction',
        category: 'finance',
        title: `Transaction ${num}`,
        subtitle: `${formatHumanLabel(String(r.tender_type || 'Payment'))} • $${Number(r.amount || 0).toFixed(2)}`,
        code: num,
        status: 'Recorded',
        metadata: [{ label: 'Date', value: formatShortDate(r.created_at as string) }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/finance-accounts/transactions?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_txn', label: 'View Transactions', href: `/finance-accounts/transactions?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    },
  },

  refund: {
    entityType: 'refund',
    requiredPermissions: ['clinic:finance:read', 'clinic:invoices:read'],
    sensitiveAudit: true,
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, refund_number, amount, reason, status, updated_at
         FROM his_refund_vouchers
         WHERE tenant_id = $1 AND LOWER(refund_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.refund_number || r.id);
      return {
        id: String(r.id),
        entityType: 'refund',
        category: 'finance',
        title: `Refund ${num}`,
        subtitle: `$${Number(r.amount || 0).toFixed(2)} • ${String(r.reason || 'Refund Voucher')}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Processed')),
        metadata: [],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/finance-accounts/payments?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_ref', label: 'View Payments', href: `/finance-accounts/payments?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  practitioner: {
    entityType: 'practitioner',
    requiredPermissions: ['clinic:practitioners:read', 'clinic:appointments:read'],
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, license_number, first_name, last_name, specialty, is_active, updated_at
         FROM cln_practitioners WHERE tenant_id = $1 AND LOWER(license_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const id = String(r.id);
      return {
        id,
        entityType: 'practitioner',
        category: 'staff',
        title: `Dr. ${String(r.first_name || '')} ${String(r.last_name || '')}`.trim(),
        subtitle: String(r.specialty || 'Medical Practitioner'),
        code: String(r.license_number || id),
        status: r.is_active ? 'Active' : 'Inactive',
        metadata: [{ label: 'Specialty', value: String(r.specialty || 'General') }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/clinic/doctors/doctor-details?id=${encodeURIComponent(id)}`,
        actions: [{ id: 'open_doc', label: 'Doctor Profile', href: `/clinic/doctors/doctor-details?id=${encodeURIComponent(id)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.updated_at)).toISOString(),
      };
    },
  },

  staff: {
    entityType: 'staff',
    requiredPermissions: ['clinic:staff:read'],
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, employee_number, first_name, last_name, designation, status, created_at
         FROM hr_employees WHERE tenant_id = $1 AND LOWER(employee_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.employee_number || r.id);
      return {
        id: String(r.id),
        entityType: 'staff',
        category: 'staff',
        title: `${String(r.first_name || '')} ${String(r.last_name || '')}`.trim(),
        subtitle: String(r.designation || 'Staff'),
        code: num,
        status: formatHumanLabel(String(r.status || 'Active')),
        metadata: [],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/hrm/staffs?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_stf', label: 'Staff Directory', href: `/hrm/staffs?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    },
  },

  queue_token: {
    entityType: 'queue_token',
    requiredPermissions: ['clinic:queue:read', 'clinic:appointments:read'],
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT q.id, q.token_number, q.status, q.priority, q.check_in_time, p.first_name, p.last_name
         FROM cln_queue_entries q LEFT JOIN cln_patients p ON p.id = q.patient_id
         WHERE q.tenant_id = $1 AND LOWER(q.token_number) = LOWER($2) ORDER BY q.check_in_time DESC LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.token_number || r.id);
      return {
        id: String(r.id),
        entityType: 'queue_token',
        category: 'appointments',
        title: `${num} — ${String(r.first_name || '')} ${String(r.last_name || '')}`.trim(),
        subtitle: `Priority: ${formatHumanLabel(String(r.priority || 'Normal'))}`,
        code: num,
        status: formatHumanLabel(String(r.status || 'Waiting')),
        metadata: [{ label: 'Check-In', value: formatShortDate(r.check_in_time as string) }],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/receptionist-queue-live?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_q', label: 'Open Queue', href: `/receptionist-queue-live?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.check_in_time)).toISOString(),
      };
    },
  },

  ticket: {
    entityType: 'ticket',
    requiredPermissions: [],
    async execute(db, ctx, code) {
      const res = await db.query<Record<string, unknown>>(
        `SELECT id, ticket_number, subject, category, status, created_at FROM sup_tickets
         WHERE tenant_id = $1 AND LOWER(ticket_number) = LOWER($2) LIMIT 1`,
        [ctx.tenantId, code],
        ctx.tenantId,
      );
      const r = res.rows[0];
      if (!r) return null;
      const num = String(r.ticket_number || r.id);
      return {
        id: String(r.id),
        entityType: 'ticket',
        category: 'other',
        title: `${num} — ${String(r.subject)}`,
        subtitle: formatHumanLabel(String(r.category || 'Support')),
        code: num,
        status: formatHumanLabel(String(r.status || 'Open')),
        metadata: [],
        matchedFields: ['code'],
        score: 1200,
        matchTier: 'exact_id',
        href: `/tickets?q=${encodeURIComponent(num)}`,
        actions: [{ id: 'open_tkt', label: 'View Ticket', href: `/tickets?q=${encodeURIComponent(num)}`, intent: 'primary' }],
        updatedAt: new Date(String(r.created_at)).toISOString(),
      };
    },
  },
};
