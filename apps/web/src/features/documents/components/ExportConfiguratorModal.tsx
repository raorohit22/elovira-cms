/**
 * @fileoverview Enterprise Excel, CSV & PDF Export Configurator Modal
 * @module features/documents/components/ExportConfiguratorModal
 */

import React, { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, BookmarkPlus, Download, FileSpreadsheet, Play } from 'lucide-react';
import type { CsvDelimiter, ExportColumnSpec } from '@elovira/contracts';
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Label,
  Modal,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Separator,
  Switch,
  toast,
} from '@elovira/ui';
import { useExportPresets } from '../hooks/use-documents';
import { documentsApi } from '../services/documents-api';

export interface ExportConfiguratorModalProps {
  isOpen: boolean;
  onClose: () => void;
  documentType: string;
  title: string;
  availableColumns: ExportColumnSpec[];
  rows: Array<Record<string, unknown>>;
  entityType?: string;
}

interface SelectableColumn extends ExportColumnSpec {
  enabled: boolean;
}

export const ExportConfiguratorModal: React.FC<ExportConfiguratorModalProps> = ({
  isOpen,
  onClose,
  documentType,
  title,
  availableColumns,
  rows,
  entityType,
}) => {
  const { data: presets = [], refetch: refetchPresets } = useExportPresets(documentType);

  const columnsSignature = useMemo(() => availableColumns.map((c) => c.key).join('|'), [availableColumns]);
  const [format, setFormat] = useState<'xlsx' | 'csv' | 'pdf'>('xlsx');
  const [columnOverride, setColumnOverride] = useState<{ sig: string; cols: SelectableColumn[] } | null>(null);
  const columns = useMemo<SelectableColumn[]>(() => {
    if (columnOverride && columnOverride.sig === columnsSignature) {
      return columnOverride.cols;
    }
    return availableColumns.map((c) => ({ ...c, enabled: true }));
  }, [availableColumns, columnOverride, columnsSignature]);
  const setColumns = (updater: SelectableColumn[] | ((prev: SelectableColumn[]) => SelectableColumn[])) => {
    const nextCols = typeof updater === 'function' ? updater(columns) : updater;
    setColumnOverride({ sig: columnsSignature, cols: nextCols });
  };
  const [delimiter, setDelimiter] = useState<CsvDelimiter>(',');
  const [includeBom, setIncludeBom] = useState(true);
  const [freezeHeader, setFreezeHeader] = useState(true);
  const [autoFilter, setAutoFilter] = useState(true);
  const [includeSummaryRow, setIncludeSummaryRow] = useState(true);
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [presetName, setPresetName] = useState('');
  const [isRunning, setIsRunning] = useState(false);

  const moveColumn = (idx: number, delta: -1 | 1) => {
    const nextIdx = idx + delta;
    if (nextIdx < 0 || nextIdx >= columns.length) return;
    setColumns((prev) => {
      const copy = [...prev];
      const [item] = copy.splice(idx, 1);
      copy.splice(nextIdx, 0, item);
      return copy;
    });
  };

  const handleLoadPreset = (presetId: string) => {
    const found = presets.find((p) => p.id === presetId);
    if (!found) return;
    setFormat(found.format);
    if (found.csvOptions.delimiter) setDelimiter(found.csvOptions.delimiter);
    if (found.csvOptions.includeBom !== undefined) setIncludeBom(found.csvOptions.includeBom);
    if (found.excelOptions.freezeHeader !== undefined) setFreezeHeader(found.excelOptions.freezeHeader);
    if (found.excelOptions.autoFilter !== undefined) setAutoFilter(found.excelOptions.autoFilter);
    if (found.excelOptions.includeSummaryRow !== undefined) setIncludeSummaryRow(found.excelOptions.includeSummaryRow);

    const enabledKeys = new Set(found.columns.map((c) => c.key));
    const ordered: SelectableColumn[] = [];
    for (const savedCol of found.columns) {
      const base = availableColumns.find((a) => a.key === savedCol.key);
      if (base) ordered.push({ ...base, header: savedCol.header || base.header, enabled: true });
    }
    for (const base of availableColumns) {
      if (!enabledKeys.has(base.key)) ordered.push({ ...base, enabled: false });
    }
    setColumns(ordered);
    toast.success(`Loaded export preset '${found.name}'`);
  };

  const handleSavePreset = async () => {
    const selected = columns.filter((c) => c.enabled);
    if (!presetName.trim() || selected.length === 0) {
      toast.error('Enter a preset name and select at least one column');
      return;
    }
    try {
      await documentsApi.saveExportPreset({
        documentType,
        name: presetName.trim(),
        format,
        columns: selected,
        csvOptions: { delimiter, includeBom },
        excelOptions: { freezeHeader, autoFilter, includeSummaryRow },
      });
      setPresetName('');
      await refetchPresets();
      toast.success('Export preset saved');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Failed to save preset');
    }
  };

  const handleExport = async () => {
    const selected = columns.filter((c) => c.enabled);
    if (selected.length === 0) {
      toast.error('Select at least one column to export');
      return;
    }
    const filteredRows = rows.filter((row) => {
      if (!dateFrom && !dateTo) return true;
      const candidate = row.date || row.createdAt || row.startTime || row.timestamp;
      if (!candidate) return true;
      const iso = String(candidate).slice(0, 10);
      if (dateFrom && iso < dateFrom) return false;
      if (dateTo && iso > dateTo) return false;
      return true;
    });

    setIsRunning(true);
    try {
      const resp = await documentsApi.generateOrQueueExport(
        {
          documentType,
          format,
          title,
          columns: selected,
          rows: filteredRows,
          entityType,
          dateRange: dateFrom || dateTo ? { from: dateFrom || undefined, to: dateTo || undefined } : undefined,
          csvOptions: { delimiter, includeBom },
          excelOptions: { freezeHeader, autoFilter, includeSummaryRow, additionalSheets: true },
        },
        `elovira-${documentType}.${format}`,
      );
      if (resp.asyncJob) {
        toast.info(`Large dataset queued (${resp.asyncJob.id}). Download from Settings -> Export History.`);
      } else {
        toast.success(`Exported ${filteredRows.length} rows as ${format.toUpperCase()}`);
      }
      onClose();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Export failed');
    } finally {
      setIsRunning(false);
    }
  };

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={`Configure Export — ${title}`} className="max-w-3xl">
      <div className="space-y-4 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 dark:bg-slate-900 p-3 rounded-xs border border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-2">
            <Badge variant="outline">{rows.length} rows ready</Badge>
            <Badge variant="secondary">{columns.filter((c) => c.enabled).length} columns active</Badge>
          </div>
          {presets.length > 0 && (
            <Select onValueChange={handleLoadPreset}>
              <SelectTrigger className="h-8 w-52 text-xs">
                <SelectValue placeholder="Load saved preset..." />
              </SelectTrigger>
              <SelectContent>
                {presets.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    {p.name} ({p.format.toUpperCase()})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="space-y-1">
            <Label>Export Format</Label>
            <Select value={format} onValueChange={(v) => setFormat(v as 'xlsx' | 'csv' | 'pdf')}>
              <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
              <SelectContent>
                <SelectItem value="xlsx">Excel Workbook (.xlsx)</SelectItem>
                <SelectItem value="csv">Hardened CSV (.csv)</SelectItem>
                <SelectItem value="pdf">Formatted PDF Table (.pdf)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="space-y-1">
            <Label>Date From (Optional)</Label>
            <Input type="date" value={dateFrom} onChange={(e) => setDateFrom(e.target.value)} className="h-8 text-xs" />
          </div>
          <div className="space-y-1">
            <Label>Date To (Optional)</Label>
            <Input type="date" value={dateTo} onChange={(e) => setDateTo(e.target.value)} className="h-8 text-xs" />
          </div>
        </div>

        {format === 'csv' && (
          <div className="grid grid-cols-2 gap-3 p-3 rounded-xs border border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <Label>CSV Delimiter</Label>
              <Select value={delimiter} onValueChange={(v) => setDelimiter(v as CsvDelimiter)}>
                <SelectTrigger className="h-8 text-xs"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value=",">Comma (,)</SelectItem>
                  <SelectItem value=";">Semicolon (;)</SelectItem>
                  <SelectItem value={'\t'}>Tab (TSV)</SelectItem>
                  <SelectItem value="|">Pipe (|)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center justify-between pt-5">
              <span>Include UTF-8 BOM (Excel compatible)</span>
              <Switch checked={includeBom} onCheckedChange={setIncludeBom} />
            </div>
          </div>
        )}

        {format === 'xlsx' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 rounded-xs border border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span>Freeze Header Row</span>
              <Switch checked={freezeHeader} onCheckedChange={setFreezeHeader} />
            </div>
            <div className="flex items-center justify-between">
              <span>Enable Auto-Filters</span>
              <Switch checked={autoFilter} onCheckedChange={setAutoFilter} />
            </div>
            <div className="flex items-center justify-between">
              <span>Include Totals Row</span>
              <Switch checked={includeSummaryRow} onCheckedChange={setIncludeSummaryRow} />
            </div>
          </div>
        )}

        <div className="space-y-1.5">
          <Label>Columns & Ordering (Editable Headers)</Label>
          <div className="max-h-56 overflow-y-auto divide-y divide-slate-200 dark:divide-slate-800 border border-slate-200 dark:border-slate-800 rounded-xs">
            {columns.map((col, idx) => (
              <div key={col.key} className="flex items-center gap-2 px-3 py-1.5 bg-white dark:bg-slate-900">
                <Checkbox
                  checked={col.enabled}
                  onCheckedChange={(checked) =>
                    setColumns((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, enabled: Boolean(checked) } : c)),
                    )
                  }
                />
                <Input
                  value={col.header}
                  onChange={(e) =>
                    setColumns((prev) =>
                      prev.map((c, i) => (i === idx ? { ...c, header: e.target.value } : c)),
                    )
                  }
                  className="h-7 text-xs flex-1"
                />
                <span className="text-[11px] font-mono text-slate-400 w-24 truncate">{col.key}</span>
                <Button type="button" variant="ghost" size="icon-xs" disabled={idx === 0} onClick={() => moveColumn(idx, -1)}>
                  <ArrowUp className="w-3.5 h-3.5" />
                </Button>
                <Button type="button" variant="ghost" size="icon-xs" disabled={idx === columns.length - 1} onClick={() => moveColumn(idx, 1)}>
                  <ArrowDown className="w-3.5 h-3.5" />
                </Button>
              </div>
            ))}
          </div>
        </div>

        <Separator />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Input
              placeholder="Save preset as..."
              value={presetName}
              onChange={(e) => setPresetName(e.target.value)}
              className="h-8 w-44 text-xs"
            />
            <Button type="button" variant="outline" size="sm" onClick={handleSavePreset}>
              <BookmarkPlus className="w-3.5 h-3.5 mr-1" /> Save Preset
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Button type="button" variant="outline" size="sm" onClick={onClose}>
              Cancel
            </Button>
            <Button type="button" size="sm" disabled={isRunning} onClick={handleExport}>
              {format === 'pdf' ? <Download className="w-3.5 h-3.5 mr-1.5" /> : format === 'xlsx' ? <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" /> : <Play className="w-3.5 h-3.5 mr-1.5" />}
              {isRunning ? 'Exporting...' : `Export ${format.toUpperCase()}`}
            </Button>
          </div>
        </div>
      </div>
    </Modal>
  );
};
