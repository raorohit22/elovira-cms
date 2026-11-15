/**
 * @file PatientPrescriptionDetailModal.tsx
 * @description Dialog modal displaying itemized prescription details and medication instructions.
 *
 * @module features/patient-portal/prescriptions/components/PatientPrescriptionDetailModal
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

export interface PrescriptionRecord {
  id: string;
  title: string;
  doctorName: string;
  doctorSpecialty: string;
  doctorAvatar: string;
  prescribedDate: string;
  expiryDate: string;
  status: "Active" | "Refill Due" | "Completed";
  medications: { name: string; dosage: string; frequency: string }[];
}

interface PatientPrescriptionDetailModalProps {
  rx: PrescriptionRecord | null;
  isOpen: boolean;
  onClose: () => void;
}

export const PatientPrescriptionDetailModal: React.FC<PatientPrescriptionDetailModalProps> = ({
  rx,
  isOpen,
  onClose,
}) => {
  if (!rx) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-lg rounded-xs p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
            <span>{rx.title}</span>
            <span className="text-xs font-mono font-normal text-slate-400">{rx.id}</span>
          </DialogTitle>
        </DialogHeader>

        <div className="py-2 text-xs space-y-4">
          <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-200 dark:border-slate-700">
            <div>
              <span className="text-[11px] text-slate-400 block">Doctor</span>
              <span className="font-semibold text-slate-900 dark:text-slate-100">
                {rx.doctorName}
              </span>
              <span className="text-[11px] text-slate-500 block">{rx.doctorSpecialty}</span>
            </div>
            <div>
              <span className="text-[11px] text-slate-400 block">Validity</span>
              <span className="text-slate-800 dark:text-slate-200">
                {rx.prescribedDate} &rarr; {rx.expiryDate}
              </span>
            </div>
          </div>

          <div>
            <h6 className="font-bold text-slate-900 dark:text-slate-100 mb-2">
              Medications &amp; Dosage Instructions:
            </h6>
            <div className="space-y-2">
              {rx.medications.map((med, idx) => (
                <div
                  key={idx}
                  className="p-2.5 rounded-xs border border-slate-200 dark:border-slate-700 flex items-center justify-between"
                >
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                      {med.name}{" "}
                      <span className="font-normal text-slate-500">({med.dosage})</span>
                    </p>
                    <p className="text-[11px] text-slate-500 mb-0">{med.frequency}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <DialogFooter className="flex justify-end gap-2">
          <Button variant="outline" size="sm" onClick={onClose} className="h-8 text-xs rounded-xs">
            Close
          </Button>
          <Button
            size="sm"
            onClick={() => {
              toast.success(`Downloading ${rx.title} PDF`);
              onClose();
            }}
            className="h-8 text-xs rounded-xs bg-primary text-white"
          >
            <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
