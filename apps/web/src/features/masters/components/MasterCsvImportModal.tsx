/**
 * @fileoverview Reusable CSV Dry-Run Validation & Import Dialog for Master Catalogs
 * @module features/masters/components/MasterCsvImportModal
 */

import { useState, type ChangeEvent } from 'react';
import { CheckCircle2, FileSpreadsheet, Upload, AlertTriangle } from 'lucide-react';
import type { MasterCsvImportResult } from '@elovira/contracts';
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
  Textarea,
  toast,
} from '@elovira/ui';
import { useImportMasterCsvMutation } from '@/lib/hooks/use-masters';

export interface MasterCsvImportModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  masterKey: string;
  masterName: string;
  expectedColumnsHint?: string;
  onImported?: () => void;
}

export function MasterCsvImportModal({
  open,
  onOpenChange,
  masterKey,
  masterName,
  expectedColumnsHint = 'code,label,description,parentCode,sortOrder,status',
  onImported,
}: MasterCsvImportModalProps) {
  const [csvContent, setCsvContent] = useState('');
  const [preview, setPreview] = useState<MasterCsvImportResult | null>(null);
  const importMutation = useImportMasterCsvMutation(masterKey);

  const handleFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setCsvContent(text);
    setPreview(null);
  };

  const runImport = async (dryRun: boolean) => {
    if (!csvContent.trim()) {
      toast.error('Please upload a CSV file or paste CSV rows first.');
      return;
    }
    try {
      const result = await importMutation.mutateAsync({ csvContent, dryRun });
      setPreview(result);
      if (!dryRun) {
        toast.success(`Imported ${result.importedCount} ${masterName} record(s)`);
        setCsvContent('');
        setPreview(null);
        onOpenChange(false);
        onImported?.();
      }
    } catch (err) {
      toast.error((err as { message?: string })?.message || 'CSV validation/import failed');
    }
  };

  const canCommit = Boolean(preview && preview.dryRun && preview.validRows > 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-base">
            <FileSpreadsheet className="h-4 w-4 text-primary" />
            Import {masterName} CSV
          </DialogTitle>
          <DialogDescription className="text-xs">
            Validate rows via dry-run before writing to PostgreSQL. Expected columns:{' '}
            <code className="rounded bg-muted px-1 py-0.5 font-mono text-[11px]">{expectedColumnsHint}</code>
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-3 py-1">
          <div className="space-y-1.5">
            <Label className="text-xs">Upload CSV File</Label>
            <Input type="file" accept=".csv,text/csv" onChange={handleFileChange} className="h-9 text-xs" />
          </div>

          <div className="space-y-1.5">
            <Label className="text-xs">Or Paste CSV Content</Label>
            <Textarea
              rows={6}
              value={csvContent}
              onChange={(e) => {
                setCsvContent(e.target.value);
                setPreview(null);
              }}
              placeholder={expectedColumnsHint}
              className="font-mono text-xs"
            />
          </div>

          {preview && (
            <div className="rounded-lg border bg-card p-3 space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <Badge variant="outline">Total Rows: {preview.totalRows}</Badge>
                <Badge variant="default" className="bg-emerald-600">
                  Valid: {preview.validRows}
                </Badge>
                {preview.errors.length > 0 && (
                  <Badge variant="destructive">Errors: {preview.errors.length}</Badge>
                )}
              </div>

              {preview.errors.length > 0 ? (
                <div className="max-h-36 overflow-y-auto space-y-1 rounded bg-destructive/5 p-2 text-xs text-destructive">
                  {preview.errors.map((err, idx) => (
                    <div key={`${err.row}-${idx}`} className="flex items-start gap-1.5">
                      <AlertTriangle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
                      <span>
                        Row {err.row}
                        {err.code ? ` (${err.code})` : ''}: {err.message}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="flex items-center gap-1.5 text-xs text-emerald-600 font-medium">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  All rows passed validation checks and are ready to import.
                </p>
              )}
            </div>
          )}
        </div>

        <DialogFooter className="gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={importMutation.isPending || !csvContent.trim()}
            onClick={() => runImport(true)}
          >
            Validate (Dry Run)
          </Button>
          <Button
            type="button"
            size="sm"
            disabled={importMutation.isPending || !canCommit}
            onClick={() => runImport(false)}
            className="gap-1.5"
          >
            <Upload className="h-3.5 w-3.5" />
            Commit Import
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
