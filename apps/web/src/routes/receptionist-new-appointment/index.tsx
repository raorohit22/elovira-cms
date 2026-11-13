/**
 * @file index.tsx
 * @description Receptionist New Appointment route matching receptionist-new-appointment.html.
 *
 * @module routes/receptionist-new-appointment/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistNewAppointmentForm } from "@/features/receptionist-portal/appointments/components/ReceptionistNewAppointmentForm";

export const Route = createFileRoute("/receptionist-new-appointment/")({
  component: ReceptionistNewAppointmentPage,
});

function ReceptionistNewAppointmentPage() {
  return <ReceptionistNewAppointmentForm />;
}
