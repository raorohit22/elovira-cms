/**
 * @file PrescriptionPreviewDialog.tsx
 * @description Modal viewing prescribed medication details paired with Print Preview & PDF export.
 *
 * @module features/doctor-portal/prescriptions/components/PrescriptionPreviewDialog
 */

import React, { useState } from "react";
import { Download, Printer } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  Button,
  toast,
} from "@elovira/ui";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";
import { documentsApi } from "@/features/documents/services/documents-api";
import type { DoctorPrescriptionRecord } from "@/lib/hooks/use-doctor-portal";
import { buildDoctorPrescriptionRenderRequest } from "../utils/prescription-render";

interface PrescriptionPreviewDialogProps {
  item: DoctorPrescriptionRecord | null;
  onClose: () => void;
}

export const PrescriptionPreviewDialog: React.FC<PrescriptionPreviewDialogProps> = ({
  item,
  onClose,
}) => {
  const [isPrintOpen, setIsPrintOpen] = useState(false);

  if (!item) return null;

  const renderRequest = buildDoctorPrescriptionRenderRequest(item);

  const handleDownloadPdf = async () => {
    try {
      await documentsApi.downloadPdfFromRequest(renderRequest, `${item.id}.pdf`);
      toast.success(`Downloaded ${item.id}.pdf`);
    } catch {
      toast.error("Failed to download prescription PDF");
    }
  };

  return (
    <>
      <Dialog open={!!item} onOpenChange={(open) => !open && onClose()}>
        <DialogContent className="sm:max-w-lg rounded-xs">
          <DialogHeader>
            <div className="flex items-center justify-between">
              <DialogTitle className="text-base font-bold">
                Prescription Details — {item.id}
              </DialogTitle>
            </div>
          </DialogHeader>

          <div className="space-y-4 text-xs">
            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border">
              <img
                src={item.patientAvatar}
                alt={item.patientName}
                className="w-10 h-10 rounded-full object-cover"
              />
              <div>
                <p className="font-bold text-slate-900 dark:text-slate-100 mb-0.5">
                  {item.patientName}
                </p>
                <p className="text-slate-500 mb-0">{item.patientPhone}</p>
              </div>
            </div>

            <div>
              <h6 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Prescribed Drugs:
              </h6>
              <p className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-slate-100 font-medium">
                {item.medicines}
              </p>
            </div>

            <div>
              <h6 className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Dosage & Instructions:
              </h6>
              <p className="p-2.5 rounded-xs bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                {item.instructions}
              </p>
            </div>

            <div className="pt-2 flex items-center justify-end gap-2 border-t">
              <Button variant="outline" size="sm" onClick={onClose} className="h-8 text-xs rounded-xs">
                Close
              </Button>
              <Button variant="outline" size="sm" onClick={handleDownloadPdf} className="h-8 text-xs rounded-xs">
                <Download className="w-3.5 h-3.5 mr-1" />
                PDF
              </Button>
              <Button size="sm" onClick={() => setIsPrintOpen(true)} className="h-8 text-xs rounded-xs bg-primary text-white">
                <Printer className="w-3.5 h-3.5 mr-1" />
                Print Preview
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {isPrintOpen && (
        <PrintPreviewDialog
          key={`rx-preview-${item.id}`}
          isOpen={isPrintOpen}
          onClose={() => setIsPrintOpen(false)}
          title={`Prescription Preview — ${item.id}`}
          renderRequest={renderRequest}
        />
      )}
    </>
  );
};
