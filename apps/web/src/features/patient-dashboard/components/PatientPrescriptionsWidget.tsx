/**
 * @file PatientPrescriptionsWidget.tsx
 * @description Patient Dashboard widget showing active medications and prescriptions connected to PostgreSQL cln_prescriptions.
 *
 * @module features/patient-dashboard/components/PatientPrescriptionsWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Pill, Eye, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { usePatientDashboardData } from "../context/PatientDashboardContext";

interface PrescriptionItemView {
  id: string;
  medicationName: string;
  dosage: string;
  frequency: string;
  status: string;
  durationDays: number;
}

export const PatientPrescriptionsWidget: React.FC = () => {
  const { data } = usePatientDashboardData();
  const prescriptions = data?.prescriptions ?? [];
  const [selectedRx, setSelectedRx] = useState<PrescriptionItemView | null>(null);

  const handleDownload = (name: string) => {
    toast.success(`Downloading ${name} Prescription Summary PDF...`);
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Prescriptions
        </h5>
        <Link
          to="/patient-prescriptions"
          className="text-xs font-semibold text-primary hover:underline"
        >
          View All
        </Link>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        {prescriptions.map((rx) => (
          <div
            key={rx.id}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center min-w-0">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 mr-2.5">
                <Pill className="w-5 h-5 text-primary" />
              </div>
              <div className="min-w-0">
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mb-0">
                  {rx.medicationName}
                </h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                  {rx.dosage} • {rx.frequency}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setSelectedRx(rx)}
                className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                title="View Prescription"
              >
                <Eye className="w-3.5 h-3.5" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                onClick={() => handleDownload(rx.medicationName)}
                className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                title="Download Prescription"
              >
                <Download className="w-3.5 h-3.5" />
              </Button>
            </div>
          </div>
        ))}
      </div>

      {/* Prescription View Modal */}
      <Dialog open={!!selectedRx} onOpenChange={() => setSelectedRx(null)}>
        <DialogContent className="max-w-md rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              {selectedRx?.medicationName}
            </DialogTitle>
          </DialogHeader>

          {selectedRx && (
            <div className="space-y-3 py-2 text-xs">
              <div className="grid grid-cols-2 gap-2 p-3 bg-slate-50 dark:bg-slate-800/60 rounded-xs border border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-slate-500 block mb-0.5">Dosage</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedRx.dosage}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Frequency</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedRx.frequency}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Duration</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedRx.durationDays} Days</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Fulfillment Status</span>
                  <span className="font-semibold text-emerald-600">{selectedRx.status}</span>
                </div>
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedRx(null)}
              className="h-8 text-xs rounded-xs"
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
