/**
 * @file index.tsx
 * @description Patient Portal doctors directory route matching patient-doctors.html.
 *
 * @module routes/patient-doctors/index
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
import { PatientDoctorsList } from "@/features/patient-portal/doctors/components/PatientDoctorsList";
import { toast } from "sonner";

export const Route = createFileRoute("/patient-doctors/")({
  component: PatientDoctorsPage,
});

function PatientDoctorsPage() {
  const handleExport = (format: string) => {
    toast.success(`Exporting doctors list as ${format}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Doctors"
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

      <PatientDoctorsList />
    </div>
  );
}
