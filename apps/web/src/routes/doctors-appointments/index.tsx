/**
 * @file index.tsx
 * @description Doctor Portal Appointments route matching doctors-appointments.html.
 *
 * @module routes/doctors-appointments/index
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
import { DoctorAppointmentsList } from "@/features/doctor-portal/appointments/components/DoctorAppointmentsList";
import { NewAppointmentModal } from "@/features/doctor-dashboard/components/NewAppointmentModal";
import { toast } from "sonner";

export const Route = createFileRoute("/doctors-appointments/")({
  component: DoctorAppointmentsPage,
});

function DoctorAppointmentsPage() {
  const [modalOpen, setModalOpen] = useState(false);

  const handleExport = (type: string) => {
    toast.success(`Exporting appointments as ${type}...`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        actions={
          <div className="flex items-center gap-2">
            {/* Export Dropdown */}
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
              <DropdownMenuContent align="end" className="w-40 rounded-xs">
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

            {/* New Appointment Button */}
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

      {/* Main List */}
      <DoctorAppointmentsList />

      {/* New Appointment Modal */}
      <NewAppointmentModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
