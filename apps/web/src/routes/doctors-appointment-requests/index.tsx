/**
 * @file index.tsx
 * @description Doctor Portal Appointment Requests route matching doctors-appointment-requests.html.
 *
 * @module routes/doctors-appointment-requests/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { CalendarCheck } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { AppointmentRequestsView } from "@/features/doctor-portal/requests/components/AppointmentRequestsView";

export const Route = createFileRoute("/doctors-appointment-requests/")({
  component: AppointmentRequestsPage,
});

function AppointmentRequestsPage() {
  return (
    <div className="space-y-6">
      <PageHeader
        title="Appointment Requests"
        actions={
          <Button
            asChild
            variant="outline"
            className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs border-slate-200 dark:border-slate-800"
          >
            <Link to={"/doctors-appointments" as any}>
              <CalendarCheck className="w-3.5 h-3.5 mr-1" />
              All Appointments
            </Link>
          </Button>
        }
      />

      <AppointmentRequestsView />
    </div>
  );
}
