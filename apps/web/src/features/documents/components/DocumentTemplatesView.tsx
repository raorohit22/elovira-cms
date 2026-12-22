/**
 * @fileoverview Centralized Document Templates Settings & Designer View
 * @module features/documents/components/DocumentTemplatesView
 */

import React, { useMemo, useState } from 'react';
import { Archive, CheckCircle2, Copy, Edit3, Eye, Plus, Star } from 'lucide-react';
import type { DocumentTemplateDto } from '@elovira/contracts';
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  EmptyState,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  StatusBadge,
  toast,
} from '@elovira/ui';
import {
  useDocumentTemplates,
  useDocumentTypes,
  usePaperPresets,
  useTemplateMutations,
} from '../hooks/use-documents';
import { PrintPreviewDialog } from './PrintPreviewDialog';
import { TemplateEditorModal } from './TemplateEditorModal';
import {
  formatDocumentTypeLabel,
  formatPaperOrientationLabel,
  formatStatusText,
} from '@/lib/display-labels';

export const DocumentTemplatesView: React.FC = () => {
  const [typeFilter, setTypeFilter] = useState<string>('all');
  const [editingTemplate, setEditingTemplate] = useState<DocumentTemplateDto | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState<DocumentTemplateDto | null>(null);

  const { data: documentTypes = [] } = useDocumentTypes();
  const { data: paperPresets = [] } = usePaperPresets();
  const { data: templates = [], isLoading } = useDocumentTemplates(
    typeFilter === 'all' ? undefined : typeFilter,
    'all',
  );
  const { duplicate, setStatus, setDefault } = useTemplateMutations();

  const sampleContextFor = useMemo(() => {
    const map = new Map<string, Record<string, unknown>>();
    map.set('clinical_invoice', {
      invoiceNumber: 'INV-2026-1042',
      status: 'PAID',
      subtotal: 180,
      discountAmount: 10,
      taxAmount: 30.6,
      totalAmount: 200.6,
      paidAmount: 200.6,
      balanceAmount: 0,
      patient: { name: 'John Carter', mrn: 'MRN-00412', phone: '+1 555 014 8812' },
      document: { date: new Date().toISOString(), notes: 'Sample invoice preview' },
      items: [
        { description: 'Cardiology Consultation', itemType: 'CONSULTATION', quantity: 1, unitPrice: 120, amount: 120 },
        { description: '12-Lead ECG', itemType: 'PROCEDURE', quantity: 1, unitPrice: 60, amount: 60 },
      ],
    });
    return map;
  }, []);

  if (isLoading && templates.length === 0) {
    return (
      <div className="flex items-center justify-center py-16">
        <Spinner size="md" />
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Document Templates & Layout Registry
          </h3>
          <p className="text-xs text-slate-500">
            Configure clinic headers, footers, paper formats, versions, and default templates per document type.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="h-8 w-56 text-xs">
              <SelectValue placeholder="Filter by document type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Document Types</SelectItem>
              {documentTypes.map((d) => (
                <SelectItem key={d.type} value={d.type}>{d.displayName}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Button
            type="button"
            size="sm"
            onClick={() => {
              setEditingTemplate(null);
              setIsEditorOpen(true);
            }}
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> New Template
          </Button>
        </div>
      </div>

      {templates.length === 0 ? (
        <EmptyState
          title="No document templates found"
          description="Create or duplicate a template to customize clinic printing layouts."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {templates.map((tpl) => {
            const docTypeLabel = formatDocumentTypeLabel(tpl.documentType, documentTypes);
            const paperPreset = paperPresets.find((p) => p.code === tpl.paperConfig.presetCode);
            const paperLabel = paperPreset?.name || tpl.paperConfig.presetCode;
            return (
              <Card key={tpl.id} className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-none">
                <CardHeader className="pb-2 flex flex-row items-start justify-between space-y-0">
                  <div className="min-w-0 pr-2">
                    <CardTitle className="text-sm font-semibold flex items-center gap-2 truncate">
                      {tpl.name}
                      {tpl.isDefault && <Badge variant="default" className="text-[10px]">Default</Badge>}
                    </CardTitle>
                    <div className="text-[11px] text-slate-500 mt-0.5 flex flex-wrap items-center gap-1.5">
                      <Badge variant="outline" className="text-[10px] font-normal px-1.5 py-0">{docTypeLabel}</Badge>
                      <span>v{tpl.version} · {paperLabel} ({formatPaperOrientationLabel(tpl.paperConfig.orientation)})</span>
                    </div>
                  </div>
                  <StatusBadge
                    status={tpl.status}
                    label={formatStatusText(tpl.status)}
                    tone={tpl.status === 'active' ? 'success' : tpl.status === 'draft' ? 'warning' : 'neutral'}
                  />
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <p className="text-slate-600 dark:text-slate-400 line-clamp-2 min-h-[32px]">
                    {tpl.description || `Template for ${docTypeLabel}`}
                  </p>

                <div className="flex flex-wrap items-center gap-1.5 pt-1 border-t border-slate-100 dark:border-slate-800">
                  <Button type="button" variant="outline" size="xs" onClick={() => setPreviewTemplate(tpl)}>
                    <Eye className="w-3 h-3 mr-1" /> Preview
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={() => {
                      setEditingTemplate(tpl);
                      setIsEditorOpen(true);
                    }}
                  >
                    <Edit3 className="w-3 h-3 mr-1" /> Edit
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="xs"
                    onClick={async () => {
                      await duplicate.mutateAsync({ id: tpl.id });
                      toast.success(`Duplicated '${tpl.name}'`);
                    }}
                  >
                    <Copy className="w-3 h-3 mr-1" /> Clone
                  </Button>
                  {!tpl.isDefault && tpl.status === 'active' && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="xs"
                      onClick={async () => {
                        await setDefault.mutateAsync(tpl.id);
                        toast.success(`Set '${tpl.name}' as default`);
                      }}
                    >
                      <Star className="w-3 h-3 mr-1 text-amber-500" /> Set Default
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="ghost"
                    size="xs"
                    onClick={async () => {
                      const next = tpl.status === 'active' ? 'archived' : 'active';
                      await setStatus.mutateAsync({ id: tpl.id, status: next });
                      toast.success(`Template marked ${next}`);
                    }}
                  >
                    {tpl.status === 'active' ? (
                      <>
                        <Archive className="w-3 h-3 mr-1" /> Archive
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" /> Activate
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>
            );
          })}
        </div>
      )}

      {isEditorOpen && (
        <TemplateEditorModal
          key={editingTemplate?.id ?? 'new-template'}
          isOpen={isEditorOpen}
          onClose={() => setIsEditorOpen(false)}
          template={editingTemplate}
          documentTypes={documentTypes}
          paperPresets={paperPresets}
          onPreview={(tpl) => setPreviewTemplate(tpl)}
        />
      )}

      {previewTemplate && (
        <PrintPreviewDialog
          key={`${previewTemplate.id}-${previewTemplate.version}`}
          isOpen={Boolean(previewTemplate)}
          onClose={() => setPreviewTemplate(null)}
          title={`Preview — ${previewTemplate.name}`}
          renderRequest={{
            documentType: previewTemplate.documentType,
            templateCode: previewTemplate.code,
            paperConfig: previewTemplate.paperConfig,
            context: sampleContextFor.get(previewTemplate.documentType) || {
              document: { title: previewTemplate.name, number: 'SAMPLE-001', date: new Date().toISOString() },
              patient: { name: 'John Carter', mrn: 'MRN-00412', phone: '+1 555 014 8812' },
              prescriptionNumber: 'RX-SAMPLE-01',
              orderNumber: 'LAB-SAMPLE-01',
              tokenNumber: 'OPD-014',
              items: [{ description: 'Sample Line Item', medicationName: 'Paracetamol 650mg', dosage: '650mg', frequency: 'BID', durationDays: 5, quantity: 10, unitPrice: 50, amount: 50 }],
            },
          }}
        />
      )}
    </div>
  );
};
