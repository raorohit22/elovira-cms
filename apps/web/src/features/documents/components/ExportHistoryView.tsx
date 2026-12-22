/**
 * @fileoverview Print, PDF & Data Export Activity History View
 * @module features/documents/components/ExportHistoryView
 */

import React from 'react';
import { Download, RefreshCw, Trash2 } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  CardContent,
  StatusBadge,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  toast,
} from '@elovira/ui';
import { useExportHistory, useDocumentTypes } from '../hooks/use-documents';
import { documentsApi } from '../services/documents-api';
import {
  formatDocumentActionLabel,
  formatDocumentFormatLabel,
  formatDocumentTypeLabel,
  formatStatusText,
} from '@/lib/display-labels';

export const ExportHistoryView: React.FC = () => {
  const { data: logs = [], isLoading, refetch } = useExportHistory(100);
  const { data: documentTypes = [] } = useDocumentTypes();

  const handleCleanup = async () => {
    try {
      const res = await documentsApi.cleanupExpiredArtifacts();
      toast.success(`Cleaned ${res.expiredCount} expired document artifact(s)`);
      refetch();
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Cleanup failed');
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Print, PDF & Export Audit History
          </h3>
          <p className="text-xs text-slate-500">
            Tracks generated documents, queued async Excel/CSV exports, retention expiry, and download artifacts.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
            <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Refresh
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={handleCleanup}>
            <Trash2 className="w-3.5 h-3.5 mr-1.5" /> Purge Expired
          </Button>
        </div>
      </div>

      <Card className="rounded-xs border border-slate-200 dark:border-slate-800 shadow-none">
        <CardContent className="p-0 overflow-x-auto">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Timestamp</TableHead>
                <TableHead>Document Type</TableHead>
                <TableHead>Action</TableHead>
                <TableHead>Format</TableHead>
                <TableHead>Rows</TableHead>
                <TableHead>Size</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Artifact</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading && logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-xs text-slate-500 py-8">Loading export history...</TableCell>
                </TableRow>
              ) : logs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={8} className="text-center text-xs text-slate-500 py-8">No document generation or export activity recorded yet.</TableCell>
                </TableRow>
              ) : (
                logs.map((item) => (
                  <TableRow key={item.id}>
                    <TableCell className="text-xs">{new Date(item.createdAt).toLocaleString()}</TableCell>
                    <TableCell className="text-xs font-medium">
                      {formatDocumentTypeLabel(item.documentType, documentTypes, item.documentTypeName)}
                    </TableCell>
                    <TableCell className="text-xs">{formatDocumentActionLabel(item.action)}</TableCell>
                    <TableCell><Badge variant="outline" className="text-[10px]">{formatDocumentFormatLabel(item.format)}</Badge></TableCell>
                    <TableCell className="text-xs font-mono">{item.rowCount}</TableCell>
                    <TableCell className="text-xs font-mono">{item.sizeBytes ? `${(item.sizeBytes / 1024).toFixed(1)} KB` : '-'}</TableCell>
                    <TableCell>
                      <StatusBadge
                        status={item.status}
                        label={formatStatusText(item.status)}
                        tone={item.status === 'completed' ? 'success' : item.status === 'failed' ? 'danger' : item.status === 'expired' ? 'neutral' : 'warning'}
                      />
                    </TableCell>
                    <TableCell className="text-right">
                      {item.fileId && item.status === 'completed' ? (
                        <Button
                          type="button"
                          variant="ghost"
                          size="xs"
                          onClick={() => documentsApi.downloadJobArtifact(item.id, item.fileName || `export.${item.format}`)}
                        >
                          <Download className="w-3.5 h-3.5 mr-1" /> Download
                        </Button>
                      ) : (
                        <span className="text-[11px] text-slate-400">
                          {item.fileName || (item.action === 'preview' ? 'Inline Preview' : '-')}
                        </span>
                      )}
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
