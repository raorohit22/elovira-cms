/**
 * @file PrescriptionPreviewDialog.tsx
 * @description Modal dialog for viewing and printing electronic prescriptions.
 *
 * @module features/doctor-portal/prescriptions/components/PrescriptionPreviewDialog
 */

import React from "react";
import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import type { DoctorPrescriptionRecord } from "@/lib/hooks/use-doctor-portal";

interface PrescriptionPreviewDialogProps {
  item: DoctorPrescriptionRecord | null;
  onClose: () => void;
}

export const PrescriptionPreviewDialog: React.FC<PrescriptionPreviewDialogProps> = ({
  item,
  onClose,
}) => {
  if (!item) return null;

  return (
    <Dialog open={!!item} onOpenChange={onClose}>
      <DialogContent className="max-w-md rounded-xs p-6">
        <DialogHeader className="border-b pb-3 mb-3">
          <div className="flex items-center justify-between">
            <div>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
                Prescription Details
              </DialogTitle>
              <p className="text-xs text-primary font-semibold mb-0">
                {item.id}
              </p>
            </div>
            <span className="text-xs text-slate-500">{item.date}</span>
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
              onClick={() => {
                toast.success("Sending to printer...");
                onClose();
              }}
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              <Printer className="w-3.5 h-3.5 mr-1" />
              Print Prescription
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
