/**
 * @file index.tsx
 * @description Receptionist Appointments directory route matching receptionist-appointments.html.
 *
 * @module routes/receptionist-appointments/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistAppointmentsList } from "@/features/receptionist-portal/appointments/components/ReceptionistAppointmentsList";

export const Route = createFileRoute("/receptionist-appointments/")({
  component: ReceptionistAppointmentsPage,
});

function ReceptionistAppointmentsPage() {
  return <ReceptionistAppointmentsList />;
}
