/**
 * @file index.tsx
 * @description Receptionist Appointment Calendar route matching receptionist-appointment-calendar.html.
 *
 * @module routes/receptionist-appointment-calendar/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistAppointmentCalendar } from "@/features/receptionist-portal/appointments/components/ReceptionistAppointmentCalendar";

export const Route = createFileRoute("/receptionist-appointment-calendar/")({
  component: ReceptionistAppointmentCalendarPage,
});

function ReceptionistAppointmentCalendarPage() {
  return <ReceptionistAppointmentCalendar />;
}
