/**
 * @file RecentlyUploadedTableView.tsx
 * @description Table component listing recently uploaded laboratory and radiology reports.
 * Matches the right column of upload-reports.html.
 *
 * Implements:
 * - File icon indicator (PDF/Image)
 * - Patient and Category metadata
 * - Processing / Uploaded status badges
 * - View details action modal trigger
 *
 * @module features/clinical/components/RecentlyUploadedTableView
 */

import React from "react";
import {
  Badge,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import {
  formatCategoryLabel,
  formatStatusText,
} from "@/lib/display-labels";
import { Eye, FileText, Image as ImageIcon } from "lucide-react";
import type { UploadedReport } from "../types/clinical";

export interface RecentlyUploadedTableViewProps {
  reports: UploadedReport[];
  onView: (report: UploadedReport) => void;
}

export const RecentlyUploadedTableView: React.FC<RecentlyUploadedTableViewProps> = ({
  reports,
  onView,
}) => {
  return (
    <div className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col h-full overflow-hidden">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Recently Uploaded</h3>
        <span className="text-xs text-slate-500 font-medium">{reports.length} files</span>
      </div>

      <div className="flex-1">
        <Table>
          <TableHeader>
            <TableRow className="border-b border-slate-200 dark:border-slate-800 bg-slate-50/75 dark:bg-slate-900/75 hover:bg-slate-50/75">
              <TableHead className="py-3 px-4 h-auto font-semibold text-slate-700 dark:text-slate-300 text-xs">File</TableHead>
              <TableHead className="py-3 px-4 h-auto font-semibold text-slate-700 dark:text-slate-300 text-xs">Patient</TableHead>
              <TableHead className="py-3 px-4 h-auto font-semibold text-slate-700 dark:text-slate-300 text-xs">Category</TableHead>
              <TableHead className="py-3 px-4 h-auto font-semibold text-slate-700 dark:text-slate-300 text-xs">Uploaded</TableHead>
              <TableHead className="py-3 px-4 h-auto font-semibold text-slate-700 dark:text-slate-300 text-xs">Status</TableHead>
              <TableHead className="py-3 px-4 h-auto font-semibold text-slate-700 dark:text-slate-300 text-xs text-right">Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
            {reports.map((report) => (
              <TableRow key={report.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40 transition-colors">
                <TableCell className="py-3 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-7 h-7 rounded-sm flex items-center justify-center shrink-0 ${
                        report.fileType === "pdf"
                          ? "bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400"
                          : "bg-primary/10 text-primary dark:bg-primary/20 dark:text-primary"
                      }`}
                    >
                      {report.fileType === "pdf" ? (
                        <FileText className="w-4 h-4" />
                      ) : (
                        <ImageIcon className="w-4 h-4" />
                      )}
                    </div>
                    <span className="font-medium text-slate-900 dark:text-slate-100 text-xs max-w-[140px] truncate">
                      {report.fileName}
                    </span>
                  </div>
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap text-xs text-slate-700 dark:text-slate-300 font-medium">
                  {report.patient.name}
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap text-xs text-slate-600 dark:text-slate-400">
                  {formatCategoryLabel(report.category)}
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap text-xs text-slate-500">
                  {report.uploadedTime}
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap">
                  <Badge
                    variant="outline"
                    className={`text-xs font-medium px-2 py-0.5 rounded-sm ${
                      report.status === "Processing"
                        ? "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40"
                        : "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                    }`}
                  >
                    {formatStatusText(report.status)}
                  </Badge>
                </TableCell>
                <TableCell className="py-3 px-4 whitespace-nowrap text-right">
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    onClick={() => onView(report)}
                    className="w-7 h-7 rounded-sm border border-slate-200 dark:border-slate-700 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 p-0"
                    title="View Details"
                  >
                    <Eye className="w-3.5 h-3.5" />
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
