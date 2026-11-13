/**
 * @file index.tsx
 * @description Patient prescriptions route matching patient-prescriptions.html.
 *
 * @module routes/patient-prescriptions/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PatientPrescriptionsList } from "@/features/patient-portal/prescriptions/components/PatientPrescriptionsList";
import { toast } from "sonner";

export const Route = createFileRoute("/patient-prescriptions/")({
  component: PatientPrescriptionsPage,
});

function PatientPrescriptionsPage() {
  const handleExport = (format: string) => {
    toast.success(`Exporting prescriptions records as ${format}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Prescriptions"
        actions={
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
            <DropdownMenuContent align="end" className="w-36 rounded-xs">
              <DropdownMenuItem
                onClick={() => handleExport("PDF")}
                className="text-xs cursor-pointer"
              >
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => handleExport("Excel")}
                className="text-xs cursor-pointer"
              >
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <PatientPrescriptionsList />
    </div>
  );
}
