/**
 * @file index.tsx
 * @description Enterprise Doctor Dashboard Route orchestrator matching doctor-dashboard.html.
 *
 * Implements:
 * - PageHeader with "+ New Appointment" and "Schedule Availability" actions.
 * - Row 1: 3 Stat KPI Cards (Total Appointments, Online Consultations, Cancelled Appointments).
 * - Row 2: 4/12 Upcoming Appointment Card + 8/12 Mixed Bar & Area Appointments Volume Chart.
 * - Row 3: 6 Mini Metric Summary Counters (Total Patient, Video Consultation, Rescheduled, Pre Visit, Walkin, Follow Ups).
 * - Row 4: Recent Appointments Table with full patient profiles, status variants, fees, and action triggers.
 * - Row 5: 3-column Grid: Doctor Weekly Availability, Donut Appointment Statistics, and Top Patients Leaderboard.
 * - New Appointment creation dialog.
 *
 * @module routes/doctor-dashboard/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { Plus, CalendarClock, MoreVertical } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { DoctorStatCards } from "@/features/doctor-dashboard/components/DoctorStatCards";
import { UpcomingAppointmentCard } from "@/features/doctor-dashboard/components/UpcomingAppointmentCard";
import { DoctorAppointmentsChart } from "@/features/doctor-dashboard/components/DoctorAppointmentsChart";
import { DoctorMetricCounters } from "@/features/doctor-dashboard/components/DoctorMetricCounters";
import { DoctorRecentAppointmentsTable } from "@/features/doctor-dashboard/components/DoctorRecentAppointmentsTable";
import { DoctorAvailabilityWidget } from "@/features/doctor-dashboard/components/DoctorAvailabilityWidget";
import { DoctorAppointmentStatsDonut } from "@/features/doctor-dashboard/components/DoctorAppointmentStatsDonut";
import { DoctorTopPatientsWidget } from "@/features/doctor-dashboard/components/DoctorTopPatientsWidget";
import { NewAppointmentModal } from "@/features/doctor-dashboard/components/NewAppointmentModal";

export const Route = createFileRoute("/doctor-dashboard/")({
  component: DoctorDashboardPage,
});

function DoctorDashboardPage() {
  const [newAppointmentOpen, setNewAppointmentOpen] = useState(false);

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Doctor Dashboard"
        actions={
          <div className="flex items-center gap-2">
            {/* Desktop Actions */}
            <div className="hidden sm:flex items-center gap-2">
              <Button
                onClick={() => setNewAppointmentOpen(true)}
                className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                New Appointment
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs"
              >
                <Link to="/doctors-schedules">
                  <CalendarClock className="h-3.5 w-3.5 mr-1" />
                  Schedule Availability
                </Link>
              </Button>
            </div>

            {/* Mobile Actions Dropdown */}
            <div className="sm:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 rounded-sm shadow-xs"
                  >
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem
                    onClick={() => setNewAppointmentOpen(true)}
                    className="cursor-pointer text-xs"
                  >
                    <Plus className="mr-2 h-4 w-4" />
                    <span>New Appointment</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer text-xs">
                    <Link to="/doctors-schedules">
                      <CalendarClock className="mr-2 h-4 w-4" />
                      <span>Schedule Availability</span>
                    </Link>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        }
      />

      {/* Row 1: 3 Stat KPI Cards with Sparklines */}
      <DoctorStatCards />

      {/* Row 2: Upcoming Appointment (4/12) + Appointments Volume Chart (8/12) */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-4 flex flex-col">
          <UpcomingAppointmentCard />
        </div>
        <div className="xl:col-span-8 flex flex-col">
          <DoctorAppointmentsChart />
        </div>
      </div>

      {/* Row 3: 6 Mini Metric Summary Counters */}
      <DoctorMetricCounters />

      {/* Row 4: Recent Appointments Table */}
      <DoctorRecentAppointmentsTable />

      {/* Row 5: Weekly Availability + Donut Appointment Statistics + Top Patients */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <DoctorAvailabilityWidget />
        <DoctorAppointmentStatsDonut />
        <DoctorTopPatientsWidget />
      </div>

      {/* New Appointment Modal */}
      <NewAppointmentModal
        open={newAppointmentOpen}
        onOpenChange={setNewAppointmentOpen}
      />
    </div>
  );
}
