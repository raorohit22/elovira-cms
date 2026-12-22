/**
 * @fileoverview Enterprise Verification Tests for Human-Readable Display Label Normalization
 * @module lib/__tests__/display-labels.test
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';
import type { DocumentActivityLogDto, DocumentTypeDefinitionDto } from '@elovira/contracts';
import {
  formatCategoryLabel,
  formatDataScopeLabel,
  formatDocumentActionLabel,
  formatDocumentFormatLabel,
  formatDocumentTypeLabel,
  formatMachineLabel,
  formatPaperCategoryLabel,
  formatPaperOrientationLabel,
  formatPaymentMethodLabel,
  formatPolicyEffectLabel,
  formatRebacRelationLabel,
  formatSecurityActionLabel,
  formatSecurityClassificationLabel,
  formatSecurityEventTypeLabel,
  formatSecurityScopeLabel,
  formatStatusText,
} from '@/lib/display-labels';
import { DOCUMENTS_QUERY_KEYS } from '@/features/documents/hooks/use-documents';
import { ExportHistoryView } from '@/features/documents/components/ExportHistoryView';
import { TransactionsTableView } from '@/features/finance/transactions/components/TransactionsTableView';
import { InvoiceDetailCard } from '@/features/invoices/components/InvoiceDetailCard';
import type { TransactionPaymentMethod, TransactionStatus } from '@/features/finance/transactions/types/transaction';
import type { Invoice } from '@/lib/hooks/use-billing';

function renderWithQuery(node: React.ReactNode, seed?: (qc: QueryClient) => void): string {
  const qc = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  seed?.(qc);
  return renderToStaticMarkup(
    <QueryClientProvider client={qc}>
      <MemoryRouter>{node}</MemoryRouter>
    </QueryClientProvider>,
  );
}

describe('Human-Readable Enterprise Display Labels', () => {
  it('formats document, security, IAM, payment, category, and status identifiers without raw slugs', () => {
    const docTypes = [{ type: 'clinical_invoice', displayName: 'Clinic Tax Invoice' }];

    expect(formatDocumentTypeLabel('clinical_invoice', docTypes)).toBe('Clinic Tax Invoice');
    expect(formatDocumentTypeLabel('clinical_invoice', [], 'Clinic Tax Invoice')).toBe('Clinic Tax Invoice');
    expect(formatDocumentTypeLabel('custom_discharge_summary')).toBe('Custom Discharge Summary');

    expect(formatDocumentActionLabel('preview')).toBe('Print Preview');
    expect(formatDocumentActionLabel('export_xlsx')).toBe('Excel Export');
    expect(formatDocumentActionLabel('export_csv')).toBe('CSV Export');
    expect(formatDocumentFormatLabel('html')).toBe('HTML');
    expect(formatDocumentFormatLabel('pdf')).toBe('PDF');

    expect(formatPaperCategoryLabel('iso')).toBe('ISO Standard');
    expect(formatPaperCategoryLabel('thermal')).toBe('Thermal Roll');
    expect(formatPaperOrientationLabel('landscape')).toBe('Landscape');

    expect(formatSecurityActionLabel('security:ip_blocked')).toBe('IP Blocked');
    expect(formatSecurityActionLabel('fast_lock:manual_lock')).toBe('Screen Locked');
    expect(formatSecurityEventTypeLabel('ip_blocked_attempt')).toBe('Blocked IP Attempt');
    expect(formatSecurityClassificationLabel('brute_force_ip')).toBe('Repeated Failed Logins per IP');
    expect(formatSecurityScopeLabel('application')).toBe('Entire Application');
    expect(formatPolicyEffectLabel('require_mfa')).toBe('Require MFA');

    expect(formatDataScopeLabel('OWN_RECORD')).toBe('Own Record Only');
    expect(formatRebacRelationLabel('CARE_TEAM_NURSE')).toBe('Care Team Nurse');
    expect(formatPaymentMethodLabel('credit_card')).toBe('Credit Card');
    expect(formatPaymentMethodLabel('upi')).toBe('UPI');

    expect(formatCategoryLabel('MEDICAL_SUPPLIES')).toBe('Medical Supplies');
    expect(formatCategoryLabel('Outpatient Care')).toBe('Outpatient Care');

    expect(formatStatusText('COMPLETED')).toBe('Completed');
    expect(formatStatusText('PENDING_REVIEW')).toBe('Pending Review');
    expect(formatStatusText('IN_CONSULTATION')).toBe('In Consultation');
    expect(formatStatusText('Partially Paid')).toBe('Partially Paid');
    expect(formatMachineLabel('lab_order:specimen_received')).toBe('Lab Order · Specimen Received');
  });

  it('renders ExportHistoryView with human-readable catalog document names, actions, formats, statuses, and preview labels', () => {
    const registryTypes: DocumentTypeDefinitionDto[] = [
      {
        type: 'clinical_invoice',
        displayName: 'Clinic Tax Invoice',
        category: 'financial',
        description: 'Tax invoice',
        dataSource: 'cln_invoices',
        supportedFormats: ['html', 'pdf'],
        defaultPaperPreset: 'A4',
        defaultTemplateCode: 'CLINICAL_INVOICE',
        requiredPermissions: ['clinic:invoices:read'],
        exportPermissions: ['documents:print'],
        placeholders: [],
        version: '1.0.0',
      },
    ];

    const historyLogs: DocumentActivityLogDto[] = [
      {
        id: 'log_1',
        tenantId: 'system',
        actorId: 'usr_superadmin_system',
        actorName: 'System SuperAdmin',
        documentType: 'clinical_invoice',
        documentTypeName: 'Clinic Tax Invoice',
        action: 'preview',
        format: 'html',
        rowCount: 1,
        status: 'COMPLETED',
        createdAt: '2026-12-19T18:09:56.000Z',
      },
    ];

    const html = renderWithQuery(<ExportHistoryView />, (qc) => {
      qc.setQueryData(DOCUMENTS_QUERY_KEYS.registry, registryTypes);
      qc.setQueryData(DOCUMENTS_QUERY_KEYS.history(100), historyLogs);
    });

    expect(html).toContain('Clinic Tax Invoice');
    expect(html).toContain('Print Preview');
    expect(html).toContain('HTML');
    expect(html).toContain('Completed');
    expect(html).toContain('Inline Preview');
    expect(html).not.toContain('clinical_invoice');
    expect(html).not.toContain('>preview<');
    expect(html).not.toContain('>COMPLETED<');
  });

  it('renders TransactionsTableView and InvoiceDetailCard without raw machine enums', () => {
    const txHtml = renderWithQuery(
      <TransactionsTableView
        transactions={[
          {
            id: 'tx_1',
            transactionId: 'TXN-001',
            patient: { id: 'pat_1', name: 'John Carter', avatar: '/avatar.png' },
            description: 'Consultation Fee',
            paidDate: '2026-12-19',
            paymentMethod: 'credit_card' as unknown as TransactionPaymentMethod,
            amount: 120,
            status: 'COMPLETED' as unknown as TransactionStatus,
          },
        ]}
      />,
    );

    expect(txHtml).toContain('Credit Card');
    expect(txHtml).toContain('Completed');
    expect(txHtml).not.toContain('credit_card');
    expect(txHtml).not.toContain('>COMPLETED<');

    const invoice: Invoice = {
      id: 'inv_1',
      invoiceNumber: 'INV-2026-1042',
      patientId: 'pat_1',
      patientName: 'John Carter',
      createdAt: '2026-12-19T10:00:00.000Z',
      status: 'PARTIALLY_PAID',
      subtotal: 180,
      discountAmount: 0,
      taxAmount: 27,
      totalAmount: 207,
      paidAmount: 100,
      balanceAmount: 107,
      items: [],
    };
    const invHtml = renderWithQuery(<InvoiceDetailCard invoice={invoice} />);

    expect(invHtml).toContain('Partially Paid');
    expect(invHtml).not.toContain('PARTIALLY_PAID');
  });
});
