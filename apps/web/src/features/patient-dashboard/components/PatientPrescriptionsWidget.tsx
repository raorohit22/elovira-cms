/**
 * @file PatientPrescriptionsWidget.tsx
 * @description Patient Dashboard widget showing recent prescriptions with preview and download triggers matching patient-dashboard.html lines 626-712.
 *
 * @module features/patient-dashboard/components/PatientPrescriptionsWidget
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { FileText, Eye, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import type { PatientPrescriptionItem } from "../types";

const RECENT_PRESCRIPTIONS: PatientPrescriptionItem[] = [
  { id: "rx-1", title: "Cardiology Prescription", date: "20 Apr 2025" },
  { id: "rx-2", title: "Dentist Prescription", date: "25 Mar 2025" },
  { id: "rx-3", title: "Dentist Prescription", date: "16 Mar 2025" },
  { id: "rx-4", title: "Dentist Prescription", date: "12 Feb 2025" },
  { id: "rx-5", title: "Cardiology Prescription", date: "04 Jan 2025" },
];

export const PatientPrescriptionsWidget: React.FC = () => {
  const [selectedRx, setSelectedRx] = useState<PatientPrescriptionItem | null>(null);

  const handleDownload = (title: string) => {
    toast.success(`Downloading ${title} PDF...`);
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
        {RECENT_PRESCRIPTIONS.map((rx) => (
          <div
            key={rx.id}
            className="flex items-center justify-between gap-2"
          >
            <div className="flex items-center min-w-0">
              <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 flex items-center justify-center shrink-0 mr-2.5">
                <FileText className="w-5 h-5 text-slate-500" />
              </div>
              <div className="min-w-0">
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mb-0">
                  {rx.title}
                </h6>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mb-0">
                  {rx.date}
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
                onClick={() => handleDownload(rx.title)}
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
              {selectedRx?.title}
            </DialogTitle>
          </DialogHeader>
          <div className="py-3 text-xs text-slate-600 dark:text-slate-300 space-y-3">
            <div className="p-3 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700">
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Prescription Date: {selectedRx?.date}
              </p>
              <p className="text-slate-500 mb-0">Prescribed by: Dr. Mick Thompson (Cardiology)</p>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1.5">
                Medications &amp; Instructions:
              </p>
              <ul className="list-disc pl-5 space-y-1">
                <li>Amlodipine 5mg - 1 tablet daily morning after breakfast</li>
                <li>Atorvastatin 20mg - 1 tablet nightly at bedtime</li>
                <li>Low sodium diet &amp; daily 30-min walking routine</li>
              </ul>
            </div>
          </div>
          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedRx(null)}
              className="h-8 text-xs rounded-xs"
            >
              Close
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (selectedRx) handleDownload(selectedRx.title);
                setSelectedRx(null);
              }}
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> Download
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
