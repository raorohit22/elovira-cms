/**
 * @file index.tsx
 * @description Receptionist Appointments directory route matching receptionist-appointments.html.
 *
 * @module routes/receptionist-appointments/index
 */

import { ReceptionistAppointmentsList } from "@/features/receptionist-portal/appointments/components/ReceptionistAppointmentsList";

export default function ReceptionistAppointmentsPage() {
  return <ReceptionistAppointmentsList />;
}
