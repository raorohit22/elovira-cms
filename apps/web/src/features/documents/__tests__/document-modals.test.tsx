/**
 * @fileoverview Full-Screen Layout & Rendering Tests for Document Template Modals (Add, Edit, Preview)
 */

import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { describe, expect, it, vi } from 'vitest';
import type { DocumentTemplateDto, DocumentTypeDefinitionDto, PaperPresetDto } from '@elovira/contracts';

vi.mock('@elovira/ui', async (importOriginal) => {
  const actual = await importOriginal<typeof import('@elovira/ui')>();
  return {
    ...actual,
    // Render Modal inline during SSR so full-screen geometry classes & child panes are asserted deterministically.
    Modal: ({
      isOpen,
      title,
      size = 'sm',
      className,
      bodyClassName,
      children,
    }: import('@elovira/ui').ModalProps) =>
      isOpen ? (
        <div
          data-slot="modal-content"
          data-modal-size={size}
          className={actual.getModalContentClasses(size, className)}
        >
          <div data-slot="modal-title">{title}</div>
          <div data-slot="modal-body" className={bodyClassName}>
            {children}
          </div>
        </div>
      ) : null,
  };
});

import { TemplateEditorModal } from '../components/TemplateEditorModal';
import { PrintPreviewDialog } from '../components/PrintPreviewDialog';

const SAMPLE_TYPES: DocumentTypeDefinitionDto[] = [
  {
    type: 'clinical_invoice',
    displayName: 'Clinical Invoice',
    category: 'billing',
    description: 'Patient billing invoice',
    dataSource: 'invoices',
    supportedFormats: ['pdf', 'xlsx', 'csv'],
    defaultPaperPreset: 'A4',
    defaultTemplateCode: 'CLINICAL_INVOICE',
    requiredPermissions: ['documents:read'],
    exportPermissions: ['documents:export'],
    placeholders: [
      {
        key: 'patient.name',
        label: 'Patient Name',
        category: 'patient',
        description: 'Full legal patient name',
        sampleValue: 'John Carter',
      },
    ],
    version: '1.0',
  },
];

const SAMPLE_PRESETS: PaperPresetDto[] = [
  {
    id: 'pp_a4',
    tenantId: 't_1',
    code: 'A4',
    name: 'A4 (210 x 297 mm)',
    category: 'standard',
    widthMm: 210,
    heightMm: 297,
    orientation: 'portrait',
    marginsMm: { top: 12, bottom: 12, left: 12, right: 12 },
    isThermal: false,
    isSystem: true,
    isActive: true,
  },
];

const SAMPLE_TEMPLATE: DocumentTemplateDto = {
  id: 'tpl_inv_1',
  tenantId: 't_1',
  code: 'CLINICAL_INVOICE',
  name: 'Standard Clinic Invoice',
  documentType: 'clinical_invoice',
  category: 'billing',
  format: 'html',
  version: 2,
  status: 'active',
  isDefault: true,
  isSystem: false,
  content: '<h1>{{patient.name}}</h1>',
  paperConfig: {
    presetCode: 'A4',
    widthMm: 210,
    heightMm: 297,
    displayUnit: 'mm',
    orientation: 'portrait',
    marginsMm: { top: 12, bottom: 12, left: 12, right: 12 },
  },
  blocksSchema: {},
  createdAt: '2026-01-01T00:00:00.000Z',
  updatedAt: '2026-01-01T00:00:00.000Z',
};

function renderWithQuery(node: React.ReactElement): string {
  const client = new QueryClient({
    defaultOptions: { queries: { retry: false } },
  });
  return renderToStaticMarkup(
    <QueryClientProvider client={client}>{node}</QueryClientProvider>,
  );
}

describe('Document Template Full-Screen Modals (Add, Edit, Preview)', () => {
  it('renders Create Template (Add) modal in full-screen workspace geometry', () => {
    const html = renderWithQuery(
      <TemplateEditorModal
        isOpen
        onClose={vi.fn()}
        template={null}
        documentTypes={SAMPLE_TYPES}
        paperPresets={SAMPLE_PRESETS}
        onPreview={vi.fn()}
      />,
    );
    expect(html).toContain('data-modal-size="full"');
    expect(html).toContain('w-screen');
    expect(html).toContain('h-dvh');
    expect(html).toContain('Create Document Template');
    expect(html).toContain('Placeholder Catalog');
    expect(html).not.toContain('max-w-[500px]');
  });

  it('renders Edit Template modal in full-screen workspace geometry with revision history tab', () => {
    const html = renderWithQuery(
      <TemplateEditorModal
        isOpen
        onClose={vi.fn()}
        template={SAMPLE_TEMPLATE}
        documentTypes={SAMPLE_TYPES}
        paperPresets={SAMPLE_PRESETS}
        onPreview={vi.fn()}
      />,
    );
    expect(html).toContain('data-modal-size="full"');
    expect(html).toContain('Edit Template — CLINICAL_INVOICE');
    expect(html).toContain('Preview Sample');
    expect(html).toContain('History');
  });

  it('renders PrintPreviewDialog (Preview) in full-screen workspace geometry with toolbar and sheet controls', () => {
    const html = renderWithQuery(
      <PrintPreviewDialog
        isOpen
        onClose={vi.fn()}
        title="Preview — Standard Clinic Invoice"
        renderRequest={{
          documentType: 'clinical_invoice',
          templateCode: 'CLINICAL_INVOICE',
          paperConfig: SAMPLE_TEMPLATE.paperConfig,
        }}
      />,
    );
    expect(html).toContain('data-modal-size="full"');
    expect(html).toContain('w-screen');
    expect(html).toContain('h-dvh');
    expect(html).toContain('Preview — Standard Clinic Invoice');
    expect(html).toContain('Header Repeat');
    expect(html).toContain('Footer Repeat');
    expect(html).toContain('Watermark');
    expect(html).toContain('Fit Page');
    expect(html).toContain('Download PDF');
    expect(html).not.toContain('max-w-[500px]');
  });

  it('resolves exact preset dimensions when partial A5 paperConfig is passed for Prescriptions', () => {
    const html = renderWithQuery(
      <PrintPreviewDialog
        isOpen
        onClose={vi.fn()}
        title="Prescription — RX-2026-001"
        renderRequest={{
          documentType: 'clinical_prescription',
          templateCode: 'CLINICAL_RX',
          paperConfig: { presetCode: 'A5' },
        }}
      />,
    );
    expect(html).toContain('148 × 210 mm');
    expect(html).not.toContain('210 × 297 mm');
  });
});
