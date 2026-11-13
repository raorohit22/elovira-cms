/**
 * @file index.tsx
 * @description Receptionist Appointment Requests route matching receptionist-appointment-requests.html.
 *
 * @module routes/receptionist-appointment-requests/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistAppointmentRequestsList } from "@/features/receptionist-portal/appointments/components/ReceptionistAppointmentRequestsList";

export const Route = createFileRoute("/receptionist-appointment-requests/")({
  component: ReceptionistAppointmentRequestsPage,
});

function ReceptionistAppointmentRequestsPage() {
  return <ReceptionistAppointmentRequestsList />;
}
