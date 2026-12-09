/**
 * @file PatientHealthReportModal.tsx
 * @description Dialog modal displaying itemized clinical findings and diagnostic report metadata.
 *
 * @module features/patient-portal/health-tracking/components/PatientHealthReportModal
 */

import React from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { downloadProtectedFile } from "@/lib/api-client";

export interface HealthReportItem {
  id: string;
  name: string;
  type: string;
  doctor: string;
  date: string;
  status: "Normal" | "Elevated" | "Requires Review";
  fileUrl?: string;
  fileSizeBytes?: number;
}

interface PatientHealthReportModalProps {
  report: HealthReportItem | null;
  isOpen: boolean;
  onClose: () => void;
  statusBadge: (status: HealthReportItem["status"]) => React.ReactNode;
}

export const PatientHealthReportModal: React.FC<PatientHealthReportModalProps> = ({
  report,
  isOpen,
  onClose,
  statusBadge,
}) => {
  if (!report) return null;

  const handleDownload = async () => {
    try {
      const endpoint =
        report.fileUrl || `/clinic/documents/${report.id.toLowerCase().replace("-", "_")}/download`;
      await downloadProtectedFile(endpoint, `${report.name}.pdf`);
      toast.success(`Downloaded PDF report: ${report.name}`);
    } catch {
      toast.error(`Unable to download binary file for ${report.name}`);
    }
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-xs p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
            <span>{report.name}</span>
            {statusBadge(report.status)}
          </DialogTitle>
        </DialogHeader>

        <div className="py-3 text-xs space-y-3">
          <div className="p-3 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2">
            <div>
              <span className="text-slate-400 block">Report ID:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{report.id}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Ordering Physician:</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">{report.doctor}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Date of Test:</span>
              <span className="text-slate-800 dark:text-slate-200">{report.date}</span>
            </div>
            <div>
              <span className="text-slate-400 block">Category:</span>
              <span className="text-slate-800 dark:text-slate-200">{report.type}</span>
            </div>
          </div>

          <div>
            <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
              Clinical Finding Summary:
            </p>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-0">
              {report.status === "Elevated"
                ? "Lipid parameters show borderline elevation in total cholesterol (210 mg/dL). Lifestyle dietary modifications and 3-month follow-up recommended."
                : report.status === "Requires Review"
                ? "Electrocardiogram indicates sinus rhythm with non-specific ST-T wave changes. Cardiologist review scheduled."
                : "All biometric and laboratory parameters verified within normative reference intervals. Continue routine preventive maintenance."}
            </p>
          </div>
        </div>

        <DialogFooter className="flex justify-end gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-8 text-xs rounded-xs"
          >
            Close
          </Button>
          <Button
            size="sm"
            onClick={handleDownload}
            className="h-8 text-xs rounded-xs bg-primary text-white"
          >
            <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
