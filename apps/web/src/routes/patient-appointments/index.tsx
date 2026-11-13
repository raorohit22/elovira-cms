/**
 * @file index.tsx
 * @description Patient Appointments route matching patient-appointments.html.
 *
 * @module routes/patient-appointments/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, Download } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { PatientAppointmentsList } from "@/features/patient-portal/appointments/components/PatientAppointmentsList";
import { PatientNewAppointmentModal } from "@/features/patient-dashboard/components/PatientNewAppointmentModal";
import { toast } from "sonner";

export const Route = createFileRoute("/patient-appointments/")({
  component: PatientAppointmentsPage,
});

function PatientAppointmentsPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const handleExport = (format: string) => {
    toast.success(`Exporting appointments as ${format}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        actions={
          <div className="flex items-center gap-2">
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

            <Button
              onClick={() => setModalOpen(true)}
              className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95 shadow-xs"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              New Appointment
            </Button>
          </div>
        }
      />

      <PatientAppointmentsList />

      <PatientNewAppointmentModal
        open={modalOpen}
        onOpenChange={setModalOpen}
      />
    </div>
  );
}
