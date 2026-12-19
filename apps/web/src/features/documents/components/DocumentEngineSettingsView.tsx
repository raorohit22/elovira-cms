/**
 * @fileoverview Print Defaults, PDF Settings & Excel/CSV Export Settings View
 * @module features/documents/components/DocumentEngineSettingsView
 */

import React, { useState } from 'react';
import { Save } from 'lucide-react';
import type {
  CsvDelimiter,
  DocumentEngineSettingsDto,
  FooterPlacementMode,
  HeaderPlacementMode,
  MeasurementUnit,
  PaperOrientation,
} from '@elovira/contracts';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Spinner,
  Switch,
  toast,
} from '@elovira/ui';
import { useDocumentConfigMutations, useDocumentEngineSettings, usePaperPresets } from '../hooks/use-documents';
import { extractDocumentErrorMessage } from '../utils/document-form.utils';

export interface DocumentEngineSettingsViewProps {
  mode: 'print' | 'pdf' | 'export';
}

export const DocumentEngineSettingsView: React.FC<DocumentEngineSettingsViewProps> = ({ mode }) => {
  const { data: settings, isLoading } = useDocumentEngineSettings();
  const { data: paperPresets = [] } = usePaperPresets();
  const { saveSettings } = useDocumentConfigMutations();
  const [draft, setDraft] = useState<DocumentEngineSettingsDto | null>(null);
  const form = draft ?? settings ?? null;
  const setForm = (next: DocumentEngineSettingsDto) => setDraft(next);

  if (isLoading || !form) {
    return (
      <div className="flex items-center justify-center py-12">
        <Spinner size="md" />
      </div>
    );
  }

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await saveSettings.mutateAsync(form);
      setDraft(null);
      toast.success('Document engine settings saved');
    } catch (err) {
      toast.error(extractDocumentErrorMessage(err, 'Failed to save settings'));
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-4 text-xs">
      {mode === 'print' && (
        <Card className="rounded-xs shadow-none border-slate-200 dark:border-slate-800">
          <CardHeader><CardTitle className="text-sm">Default Print Manager Settings</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Default Paper Size</Label>
              <Select value={form.defaultPaperPreset} onValueChange={(v) => setForm({ ...form, defaultPaperPreset: v })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  {paperPresets.map((p) => (
                    <SelectItem key={p.code} value={p.code}>{p.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Default Orientation</Label>
              <Select value={form.defaultOrientation} onValueChange={(v) => setForm({ ...form, defaultOrientation: v as PaperOrientation })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="portrait">Portrait</SelectItem>
                  <SelectItem value="landscape">Landscape</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Measurement Display Unit</Label>
              <Select value={form.defaultDisplayUnit} onValueChange={(v) => setForm({ ...form, defaultDisplayUnit: v as MeasurementUnit })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="mm">Millimeters (mm)</SelectItem>
                  <SelectItem value="cm">Centimeters (cm)</SelectItem>
                  <SelectItem value="in">Inches (in)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Default Preview Scale (0.5 – 2.0)</Label>
              <Input type="number" step="0.05" min="0.5" max="2" value={form.defaultPdfScale} onChange={(e) => setForm({ ...form, defaultPdfScale: Number(e.target.value) || 1 })} className="h-8" />
            </div>
            <div className="space-y-1.5">
              <Label>Header Repeat Policy</Label>
              <Select
                value={form.defaultHeaderPlacement || 'every_page'}
                onValueChange={(v) => setForm({ ...form, defaultHeaderPlacement: v as HeaderPlacementMode })}
              >
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="every_page">Every Page (Top Fixed Header)</SelectItem>
                  <SelectItem value="first_page">First Page Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Footer Repeat Policy</Label>
              <Select
                value={form.defaultFooterPlacement || 'every_page'}
                onValueChange={(v) => setForm({ ...form, defaultFooterPlacement: v as FooterPlacementMode })}
              >
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="every_page">Every Page (Bottom Fixed Footer)</SelectItem>
                  <SelectItem value="last_page">Last Page Only</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Show Clinic Headers & Footers by Default</span>
              <Switch checked={form.showHeaderFooterByDefault} onCheckedChange={(v) => setForm({ ...form, showHeaderFooterByDefault: v })} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Print Background Colors & Shading</span>
              <Switch checked={form.printBackgroundGraphics} onCheckedChange={(v) => setForm({ ...form, printBackgroundGraphics: v })} />
            </div>
          </CardContent>
        </Card>
      )}

      {mode === 'pdf' && (
        <Card className="rounded-xs shadow-none border-slate-200 dark:border-slate-800">
          <CardHeader><CardTitle className="text-sm">PDF Generation Engine Configuration</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Rendering Engine Preference</Label>
              <Select value={form.pdfEnginePreference} onValueChange={(v) => setForm({ ...form, pdfEnginePreference: v as 'auto' | 'playwright' | 'pdfkit' })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="auto">Auto (Playwright Chromium with PDFKit Fallback)</SelectItem>
                  <SelectItem value="playwright">Playwright HTML-to-PDF</SelectItem>
                  <SelectItem value="pdfkit">Structured Vector PDFKit (Fast Path)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Temporary Artifact Retention (Hours)</Label>
              <Input type="number" min="1" max="720" value={form.artifactRetentionHours} onChange={(e) => setForm({ ...form, artifactRetentionHours: Number(e.target.value) || 72 })} className="h-8" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Embed Unicode Fonts for Multilingual Support</span>
              <Switch checked={form.embedFontsInPdf} onCheckedChange={(v) => setForm({ ...form, embedFontsInPdf: v })} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Stamp Page Numbers (Page X of Y)</span>
              <Switch checked={form.includePageNumbers} onCheckedChange={(v) => setForm({ ...form, includePageNumbers: v })} />
            </div>
          </CardContent>
        </Card>
      )}

      {mode === 'export' && (
        <Card className="rounded-xs shadow-none border-slate-200 dark:border-slate-800">
          <CardHeader><CardTitle className="text-sm">Excel & CSV Export Standards</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label>Default CSV Delimiter</Label>
              <Select value={form.csvDefaultDelimiter} onValueChange={(v) => setForm({ ...form, csvDefaultDelimiter: v as CsvDelimiter })}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=",">Comma (,)</SelectItem>
                  <SelectItem value=";">Semicolon (;)</SelectItem>
                  <SelectItem value={'\t'}>Tab (TSV)</SelectItem>
                  <SelectItem value="|">Pipe (|)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label>Async Background Export Threshold (Rows)</Label>
              <Input type="number" min="100" max="50000" value={form.asyncExportRowThreshold} onChange={(e) => setForm({ ...form, asyncExportRowThreshold: Number(e.target.value) || 2500 })} className="h-8" />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Include UTF-8 BOM in CSV (Excel Unicode Safety)</span>
              <Switch checked={form.csvIncludeBom} onCheckedChange={(v) => setForm({ ...form, csvIncludeBom: v })} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Freeze Excel Header Row</span>
              <Switch checked={form.xlsxFreezeHeaderRow} onCheckedChange={(v) => setForm({ ...form, xlsxFreezeHeaderRow: v })} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Enable Excel Column Auto-Filters</span>
              <Switch checked={form.xlsxIncludeAutoFilter} onCheckedChange={(v) => setForm({ ...form, xlsxIncludeAutoFilter: v })} />
            </div>
            <div className="flex items-center justify-between pt-2">
              <span>Append Excel Formula Summary Totals Row</span>
              <Switch checked={form.xlsxIncludeSummaryRow} onCheckedChange={(v) => setForm({ ...form, xlsxIncludeSummaryRow: v })} />
            </div>
          </CardContent>
        </Card>
      )}

      <div className="flex justify-end">
        <Button type="submit" size="sm" disabled={saveSettings.isPending}>
          <Save className="w-3.5 h-3.5 mr-1.5" /> Save Settings
        </Button>
      </div>
    </form>
  );
};
