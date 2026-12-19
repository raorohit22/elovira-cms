/**
 * @file index.tsx
 * @description Doctor Portal Appointments route matching doctors-appointments.html.
 *
 * @module routes/doctors-appointments/index
 */

import { useState } from "react";
import { Plus } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@elovira/ui";
import { DoctorAppointmentsList } from "@/features/doctor-portal/appointments/components/DoctorAppointmentsList";
import { NewAppointmentModal } from "@/features/doctor-dashboard/components/NewAppointmentModal";
import { QuickDatasetExportMenu } from "@/features/documents/components/QuickDatasetExportMenu";
import { useDoctorPortalAppointments } from "@/lib/hooks/use-doctor-portal";

export default function DoctorAppointmentsPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const { data: appointments = [] } = useDoctorPortalAppointments();

  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointments"
        actions={
          <div className="flex items-center gap-2">
            <QuickDatasetExportMenu
              documentType="doctor_portal_report"
              title="Doctor Appointments"
              filenamePrefix="doctor-appointments"
              columns={[
                { key: "id", header: "Appointment ID", type: "text", width: 18 },
                { key: "dateTime", header: "Date & Time", type: "text", width: 22 },
                { key: "patientName", header: "Patient", type: "text", width: 24 },
                { key: "patientPhone", header: "Phone", type: "text", width: 16 },
                { key: "mode", header: "Mode", type: "text", width: 18 },
                { key: "status", header: "Status", type: "text", width: 14 },
              ]}
              rows={appointments as unknown as Array<Record<string, unknown>>}
            />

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

      <DoctorAppointmentsList />
      <NewAppointmentModal open={modalOpen} onOpenChange={setModalOpen} />
    </div>
  );
}
