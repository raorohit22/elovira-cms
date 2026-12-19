/**
 * @fileoverview Reusable Enterprise Export & Print Dropdown Menu for Feature Routes
 * @module features/documents/components/QuickDatasetExportMenu
 */

import React, { useState } from 'react';
import { Download, Printer, Settings2 } from 'lucide-react';
import type { ExportColumnSpec } from '@elovira/contracts';
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  toast,
} from '@elovira/ui';
import { documentsApi } from '../services/documents-api';
import { ExportConfiguratorModal } from './ExportConfiguratorModal';
import { PrintPreviewDialog } from './PrintPreviewDialog';

export interface QuickDatasetExportMenuProps {
  documentType: string;
  title: string;
  columns: ExportColumnSpec[];
  rows: Array<Record<string, unknown>>;
  filenamePrefix?: string;
}

export const QuickDatasetExportMenu: React.FC<QuickDatasetExportMenuProps> = ({
  documentType,
  title,
  columns,
  rows,
  filenamePrefix,
}) => {
  const [isExportModalOpen, setIsExportModalOpen] = useState(false);
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  const runDirectExport = async (format: 'pdf' | 'xlsx' | 'csv') => {
    try {
      const res = await documentsApi.generateOrQueueExport(
        { documentType, format, title, columns, rows },
        `${filenamePrefix || documentType}.${format}`,
      );
      if (res.asyncJob) {
        toast.info(`Queued large export (${res.asyncJob.id})`);
      } else {
        toast.success(`Exported ${title} as ${format.toUpperCase()}`);
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : `Failed to export as ${format.toUpperCase()}`);
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
          >
            <Download className="w-3.5 h-3.5 mr-1" />
            Export
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48 rounded-xs">
          <DropdownMenuItem onClick={() => setIsPrintOpen(true)} className="text-xs cursor-pointer">
            <Printer className="w-3.5 h-3.5 mr-2" /> Print Preview...
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => runDirectExport('pdf')} className="text-xs cursor-pointer">
            Download as PDF
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => runDirectExport('xlsx')} className="text-xs cursor-pointer">
            Download as Excel (.xlsx)
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => runDirectExport('csv')} className="text-xs cursor-pointer">
            Download as CSV
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setIsExportModalOpen(true)} className="text-xs cursor-pointer">
            <Settings2 className="w-3.5 h-3.5 mr-2" /> Configure Columns...
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {isExportModalOpen && (
        <ExportConfiguratorModal
          isOpen={isExportModalOpen}
          onClose={() => setIsExportModalOpen(false)}
          documentType={documentType}
          title={title}
          availableColumns={columns}
          rows={rows}
        />
      )}

      {isPrintOpen && (
        <PrintPreviewDialog
          isOpen={isPrintOpen}
          onClose={() => setIsPrintOpen(false)}
          title={`Print Preview — ${title}`}
          tabularDataset={{ columns, rows, filenamePrefix }}
          renderRequest={{
            documentType,
            templateCode: 'GENERIC_REPORT_TABLE',
            paperConfig: { presetCode: 'A4', orientation: 'landscape' },
            context: {
              document: { title, date: new Date().toISOString(), rowCount: rows.length },
              headers: columns.map((c) => c.header),
              rows: rows.map((r) => columns.map((c) => (r[c.key] === null || r[c.key] === undefined ? '' : String(r[c.key])))),
            },
          }}
        />
      )}
    </>
  );
};
