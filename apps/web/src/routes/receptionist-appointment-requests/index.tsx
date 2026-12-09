/**
 * @file index.tsx
 * @description Receptionist Appointment Requests route matching receptionist-appointment-requests.html.
 *
 * @module routes/receptionist-appointment-requests/index
 */

import { ReceptionistAppointmentRequestsList } from "@/features/receptionist-portal/appointments/components/ReceptionistAppointmentRequestsList";

export default function ReceptionistAppointmentRequestsPage() {
  return <ReceptionistAppointmentRequestsList />;
}
