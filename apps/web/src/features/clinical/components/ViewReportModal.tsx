/**
 * @file ViewReportModal.tsx
 * @description Modal dialog for inspecting lab and diagnostic report details.
 * Replaces the original drawer (#view_report) with a standardized enterprise centered Modal.
 *
 * @module features/clinical/components/ViewReportModal
 */

import React from "react";
import {
  Modal,
  Button,
  Badge,
  Avatar,
  AvatarImage,
  AvatarFallback,
  Label,
} from "@elovira/ui";
import { Download, FileText, Printer } from "lucide-react";
import type { LabReport } from "../types/clinical";

export interface ViewReportModalProps {
  isOpen: boolean;
  report: LabReport | null;
  onClose: () => void;
  onDownload?: (report: LabReport) => void;
  onPrint?: (report: LabReport) => void;
}

export const ViewReportModal: React.FC<ViewReportModalProps> = ({
  isOpen,
  report,
  onClose,
  onDownload,
  onPrint,
}) => {
  if (!report) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Report Details</span>
          <Badge variant="outline" className="text-primary border-primary/40 font-mono text-xs rounded-sm">
            {report.reportId}
          </Badge>
        </div>
      }
      className="sm:max-w-md"
      bodyClassName="p-5"
    >
      <div className="space-y-4 pb-1">
        {/* Report Information Section */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Test Name</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{report.testName}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Reviewed By</span>
            <span className="text-slate-800 dark:text-slate-200">{report.reviewedBy}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Report Date</span>
            <span className="text-slate-800 dark:text-slate-200">{report.date}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Result</span>
            <Badge
              variant="outline"
              className={
                report.result === "Normal"
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 text-xs font-medium rounded-sm"
                  : "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium rounded-sm"
              }
            >
              {report.result}
            </Badge>
          </div>

          <div className="flex justify-between items-center text-sm pt-1 border-t border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 font-medium">Patient</span>
            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6 rounded-full shrink-0">
                <AvatarImage src={report.patient.avatar} alt={report.patient.name} />
                <AvatarFallback className="text-[10px]">
                  {report.patient.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-slate-900 dark:text-slate-100">{report.patient.name}</span>
            </div>
          </div>
        </div>

        {/* Attached File Card */}
        <div>
          <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1.5">
            Attached Laboratory File
          </Label>
          <div className="flex items-center justify-between p-3 rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-sm bg-rose-50 text-rose-600 dark:bg-rose-950/50 dark:text-rose-400 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {report.fileName || `${report.testName.toLowerCase().replace(/\s+/g, "-")}.pdf`}
                </p>
                <p className="text-[11px] text-slate-500">{report.fileSize || "1.4 MB"} &bull; PDF Document</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0 ml-2">
              {onPrint && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onPrint(report)}
                  className="rounded-sm text-xs font-medium"
                >
                  <Printer className="w-3.5 h-3.5 mr-1" />
                  Print Preview
                </Button>
              )}
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDownload?.(report)}
                className="rounded-sm text-xs font-medium"
              >
                <Download className="w-3.5 h-3.5 mr-1" />
                PDF
              </Button>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};
