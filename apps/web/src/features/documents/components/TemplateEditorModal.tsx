/**
 * @fileoverview Interactive Document Template Editor & Placeholder Designer Modal
 * @module features/documents/components/TemplateEditorModal
 */

import React, { useMemo, useState } from 'react';
import { Eye, History, Plus, RotateCcw, Search, ShieldCheck } from 'lucide-react';
import type {
  DocumentCategory,
  DocumentTemplateDto,
  DocumentTemplateVersionDto,
  DocumentTypeDefinitionDto,
  PaperConfig,
  PaperPresetDto,
} from '@elovira/contracts';
import {
  Alert,
  AlertDescription,
  Badge,
  Button,
  Input,
  Label,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
  Textarea,
  toast,
} from '@elovira/ui';
import { useTemplateMutations } from '../hooks/use-documents';
import { documentsApi, type ValidateTemplateResponse } from '../services/documents-api';

export interface TemplateEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: DocumentTemplateDto | null;
  documentTypes: DocumentTypeDefinitionDto[];
  paperPresets: PaperPresetDto[];
  onPreview: (tpl: DocumentTemplateDto) => void;
}

export const TemplateEditorModal: React.FC<TemplateEditorModalProps> = ({
  isOpen,
  onClose,
  template,
  documentTypes,
  paperPresets,
  onPreview,
}) => {
  const { save, rollback } = useTemplateMutations();
  const [code, setCode] = useState(template?.code ?? '');
  const [name, setName] = useState(template?.name ?? '');
  const [documentType, setDocumentType] = useState(template?.documentType ?? (documentTypes[0]?.type || 'clinical_invoice'));
  const [category, setCategory] = useState<DocumentCategory>(template?.category ?? 'clinical');
  const [content, setContent] = useState(template?.content ?? '<h2>{{document.title}}</h2>\n<p>Patient: {{patient.name}}</p>');
  const [headerTemplate, setHeaderTemplate] = useState(template?.headerTemplate ?? '');
  const [footerTemplate, setFooterTemplate] = useState(template?.footerTemplate ?? '');
  const [customCss, setCustomCss] = useState(template?.customCss ?? '');
  const [watermarkText, setWatermarkText] = useState(template?.watermarkText ?? '');
  const [changeSummary, setChangeSummary] = useState('');
  const [paperConfig, setPaperConfig] = useState<PaperConfig>(
    template?.paperConfig ?? {
      presetCode: 'A4',
      widthMm: 210,
      heightMm: 297,
      displayUnit: 'mm',
      orientation: 'portrait',
      marginsMm: { top: 12, bottom: 12, left: 12, right: 12 },
    },
  );
  const [placeholderSearch, setPlaceholderSearch] = useState('');
  const [validation, setValidation] = useState<ValidateTemplateResponse | null>(null);
  const [versions, setVersions] = useState<DocumentTemplateVersionDto[]>([]);

  const selectedTypeDef = useMemo(
    () => documentTypes.find((d) => d.type === documentType),
    [documentTypes, documentType],
  );

  const filteredPlaceholders = useMemo(() => {
    const list = selectedTypeDef?.placeholders || [];
    const q = placeholderSearch.trim().toLowerCase();
    if (!q) return list;
    return list.filter(
      (p) => p.key.toLowerCase().includes(q) || p.label.toLowerCase().includes(q) || p.category.toLowerCase().includes(q),
    );
  }, [selectedTypeDef, placeholderSearch]);

  const handleInsertToken = (tokenKey: string, isList?: boolean) => {
    const snippet = isList
      ? `\n{{#each ${tokenKey}}}\n  <tr><td>{{this}}</td></tr>\n{{/each}}\n`
      : `{{${tokenKey}}}`;
    setContent((prev) => `${prev}${snippet}`);
  };

  const handleValidate = async () => {
    try {
      const res = await documentsApi.validateTemplate(content, documentType);
      setValidation(res);
      if (res.valid) toast.success(`Syntax valid (${res.placeholders.length} placeholders)`);
      else toast.error(res.errors.join('; '));
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Validation failed');
    }
  };

  const loadVersions = async () => {
    if (!template?.id) return;
    try {
      const rows = await documentsApi.listTemplateVersions(template.id);
      setVersions(rows);
    } catch {
      setVersions([]);
    }
  };

  const handleSave = async () => {
    if (!code.trim() || !name.trim() || !content.trim()) {
      toast.error('Code, Name, and Body Content are required');
      return;
    }
    try {
      const saved = await save.mutateAsync({
        id: template?.id,
        payload: {
          code: code.trim().toUpperCase(),
          name: name.trim(),
          documentType,
          category,
          format: 'html',
          content,
          headerTemplate: headerTemplate || undefined,
          footerTemplate: footerTemplate || undefined,
          customCss: customCss || undefined,
          watermarkText: watermarkText || undefined,
          paperConfig,
          changeSummary: changeSummary || undefined,
        },
      });
      toast.success(`Saved template ${saved.code} v${saved.version}`);
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save template');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      size="full"
      title={template ? `Edit Template — ${template.code}` : 'Create Document Template'}
      bodyClassName="p-0 flex flex-col overflow-hidden"
    >
      <div className="flex flex-1 min-h-0 flex-col bg-background text-xs">
        <div className="grid flex-1 min-h-0 grid-cols-1 lg:grid-cols-12 overflow-y-auto lg:overflow-hidden">
          <div className="lg:col-span-8 xl:col-span-9 min-h-0 flex flex-col lg:overflow-y-auto p-5 md:p-6 gap-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div className="space-y-1">
                <Label>Template Code</Label>
                <Input value={code} disabled={Boolean(template)} onChange={(e) => setCode(e.target.value)} placeholder="INVOICE_CUSTOM_A4" className="h-8 text-xs font-mono uppercase" />
              </div>
              <div className="space-y-1">
                <Label>Template Name</Label>
                <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Custom Clinic Invoice" className="h-8 text-xs" />
              </div>
              <div className="space-y-1">
                <Label>Document Type</Label>
                <Select value={documentType} onValueChange={(v) => {
                  setDocumentType(v);
                  const def = documentTypes.find((d) => d.type === v);
                  if (def) setCategory(def.category);
                }}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {documentTypes.map((d) => (
                      <SelectItem key={d.type} value={d.type}>{d.displayName}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div className="space-y-1">
                <Label>Default Paper Size</Label>
                <Select
                  value={paperConfig.presetCode}
                  onValueChange={(v) => {
                    const p = paperPresets.find((x) => x.code === v);
                    if (p) {
                      setPaperConfig({
                        presetCode: p.code,
                        widthMm: p.widthMm,
                        heightMm: p.heightMm,
                        displayUnit: 'mm',
                        orientation: p.orientation,
                        marginsMm: { ...p.marginsMm },
                        isThermal: p.isThermal,
                      });
                    }
                  }}
                >
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {paperPresets.map((p) => (
                      <SelectItem key={p.code} value={p.code}>{p.code} ({p.widthMm}×{p.heightMm}mm)</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Orientation</Label>
                <Select value={paperConfig.orientation} onValueChange={(v) => setPaperConfig((p) => ({ ...p, orientation: v as 'portrait' | 'landscape' }))}>
                  <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="portrait">Portrait</SelectItem>
                    <SelectItem value="landscape">Landscape</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1">
                <Label>Watermark</Label>
                <Input value={watermarkText} onChange={(e) => setWatermarkText(e.target.value)} placeholder="e.g. COPY" className="h-8 text-xs" />
              </div>
              <div className="space-y-1">
                <Label>Change Note</Label>
                <Input value={changeSummary} onChange={(e) => setChangeSummary(e.target.value)} placeholder="Version summary" className="h-8 text-xs" />
              </div>
            </div>

            {validation && !validation.valid && (
              <Alert variant="destructive">
                <AlertDescription>{validation.errors.join(' | ')}</AlertDescription>
              </Alert>
            )}
            {validation && validation.warnings.length > 0 && (
              <Alert>
                <AlertDescription>Warnings: {validation.warnings.join(', ')}</AlertDescription>
              </Alert>
            )}

            <Tabs defaultValue="body" onValueChange={(tab) => tab === 'versions' && loadVersions()} className="flex flex-1 flex-col min-h-[360px]">
              <TabsList className="h-8 w-fit">
                <TabsTrigger value="body" className="text-xs">Body Template</TabsTrigger>
                <TabsTrigger value="headerFooter" className="text-xs">Header & Footer</TabsTrigger>
                <TabsTrigger value="css" className="text-xs">Custom CSS</TabsTrigger>
                {template && <TabsTrigger value="versions" className="text-xs"><History className="w-3 h-3 mr-1" /> History</TabsTrigger>}
              </TabsList>

              <TabsContent value="body" className="mt-3 flex-1 min-h-0">
                <div className="flex h-full min-h-[360px] flex-col">
                  <Textarea value={content} onChange={(e) => setContent(e.target.value)} rows={16} className="font-mono text-xs flex-1 min-h-[360px] resize-y" />
                </div>
              </TabsContent>

              <TabsContent value="headerFooter" className="mt-3 space-y-3">
                <div className="space-y-1">
                  <Label>Custom Header HTML Override (Leave empty to use Clinic Branding Header)</Label>
                  <Textarea value={headerTemplate} onChange={(e) => setHeaderTemplate(e.target.value)} rows={6} className="font-mono text-xs" />
                </div>
                <div className="space-y-1">
                  <Label>Custom Footer HTML Override</Label>
                  <Textarea value={footerTemplate} onChange={(e) => setFooterTemplate(e.target.value)} rows={6} className="font-mono text-xs" />
                </div>
              </TabsContent>

              <TabsContent value="css" className="mt-3 flex-1 min-h-0">
                <div className="flex h-full min-h-[360px] flex-col">
                  <Textarea value={customCss} onChange={(e) => setCustomCss(e.target.value)} rows={16} placeholder=".elovira-doc-body { font-size: 11px; }" className="font-mono text-xs flex-1 min-h-[360px] resize-y" />
                </div>
              </TabsContent>

              <TabsContent value="versions" className="mt-3 space-y-2">
                {versions.length === 0 ? (
                  <p className="text-slate-500 py-8 text-center">No historical revisions recorded yet.</p>
                ) : (
                  <div className="divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xs max-h-[420px] overflow-y-auto">
                    {versions.map((v) => (
                      <div key={v.id} className="flex items-center justify-between p-2.5">
                        <div>
                          <span className="font-semibold">v{v.version}</span> · {v.changeSummary || v.name}
                          <div className="text-[11px] text-slate-500">{new Date(v.createdAt).toLocaleString()}</div>
                        </div>
                        <Button
                          type="button"
                          variant="outline"
                          size="xs"
                          onClick={async () => {
                            if (!template) return;
                            await rollback.mutateAsync({ id: template.id, version: v.version });
                            toast.success(`Rolled back to v${v.version}`);
                            onClose();
                          }}
                        >
                          <RotateCcw className="w-3 h-3 mr-1" /> Restore
                        </Button>
                      </div>
                    ))}
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </div>

          {/* Right Searchable Placeholder Catalog */}
          <div className="lg:col-span-4 xl:col-span-3 border-t lg:border-t-0 lg:border-l border-border bg-muted/20 p-4 md:p-5 flex flex-col min-h-0">
            <div className="flex items-center justify-between mb-2 shrink-0">
              <span className="font-semibold text-slate-800 dark:text-slate-200">Placeholder Catalog</span>
              <Badge variant="outline" className="text-[10px]">{filteredPlaceholders.length}</Badge>
            </div>
            <div className="relative mb-3 shrink-0">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <Input
                value={placeholderSearch}
                onChange={(e) => setPlaceholderSearch(e.target.value)}
                placeholder="Filter placeholders..."
                className="h-8 pl-8 text-xs"
              />
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
              {filteredPlaceholders.map((p) => (
                <div key={p.key} className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-800 bg-background flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="font-mono text-[11px] font-semibold text-primary truncate">{`{{${p.key}}}`}</div>
                    <div className="text-[11px] text-slate-600 dark:text-slate-300">{p.label}</div>
                    <div className="text-[10px] text-slate-400 truncate">{p.description}</div>
                  </div>
                  <Button type="button" variant="outline" size="icon-xs" onClick={() => handleInsertToken(p.key, p.isRepeatableList)} title="Insert into template">
                    <Plus className="w-3 h-3" />
                  </Button>
                </div>
              ))}
            </div>
            <div className="pt-3 mt-3 border-t border-border/60 text-[11px] text-slate-500 shrink-0">
              Supports <code className="font-mono">{'{{#if field}}'}</code>, <code className="font-mono">{'{{#each items}}'}</code>, <code className="font-mono">{'{{formatCurrency total}}'}</code>, <code className="font-mono">{'{{formatDate date}}'}</code>.
            </div>
          </div>
        </div>

        <div className="shrink-0 flex flex-wrap items-center justify-between gap-2 px-5 md:px-6 py-3 border-t border-border bg-card">
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={handleValidate}>
              <ShieldCheck className="w-3.5 h-3.5 mr-1.5" /> Validate Syntax
            </Button>
            {template && (
              <Button type="button" variant="outline" size="sm" onClick={() => onPreview({ ...template, content, headerTemplate, footerTemplate, customCss, paperConfig })}>
                <Eye className="w-3.5 h-3.5 mr-1.5" /> Preview Sample
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>Cancel</Button>
            <Button type="button" size="sm" disabled={save.isPending} onClick={handleSave}>
              <Badge variant="secondary" className="mr-1.5 px-1 text-[10px]">v{template ? template.version + 1 : 1}</Badge>
              {save.isPending ? 'Saving...' : 'Save Template'}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
