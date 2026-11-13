/**
 * @file index.tsx
 * @description Enterprise Admin Dashboard Route orchestrator matching index.html.
 *
 * Primary administrative landing page (`/`):
 * - Displays high-level clinical metric summary cards (Total Patients, Staff, Appointments, Revenue).
 * - Visualizes weekly appointment volume via interactive Apache ECharts line/bar graph.
 * - Displays popular doctor roster with availability status and patient ratings.
 * - Shows upcoming appointments queue with stacked patient-doctor avatars.
 * - Visualizes Top 3 Departments patient volume distribution via Donut chart.
 * - Renders Doctors Schedule availability breakdown and instant booking actions.
 * - Visualizes treatment category revenue metrics.
 * - Renders comprehensive All Appointments roster table.
 * - Shows Top 5 Patients by appointment frequency and total spend.
 * - Lists Recent Transactions with Stripe / PayPal gateway integrations.
 * - Provides interactive Staff Leave Requests approval/rejection workflows.
 *
 * @module routes/index
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Plus, CalendarClock, MoreVertical, CalendarHeart } from "lucide-react";
import { useDashboardStats } from "@/lib/hooks/use-dashboard-stats";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { StatSummaryCard } from "@/components/dashboard/StatSummaryCard";
import { AppointmentStatsChart } from "@/components/dashboard/AppointmentStatsChart";
import { PopularDoctorsGrid } from "@/components/dashboard/PopularDoctorsGrid";
import { UpcomingAppointmentsWidget } from "@/components/dashboard/UpcomingAppointmentsWidget";
import { TopDepartmentsChart } from "@/components/dashboard/TopDepartmentsChart";
import { DoctorsScheduleWidget } from "@/components/dashboard/DoctorsScheduleWidget";
import { IncomeByTreatmentWidget } from "@/components/dashboard/IncomeByTreatmentWidget";
import { AllAppointmentsTable } from "@/components/dashboard/AllAppointmentsTable";
import { TopPatientsWidget } from "@/components/dashboard/TopPatientsWidget";
import { RecentTransactionsWidget } from "@/components/dashboard/RecentTransactionsWidget";
import { LeaveRequestsWidget } from "@/components/dashboard/LeaveRequestsWidget";

import bg01 from "@/assets/img/bg/bg-01.svg";
import bg02 from "@/assets/img/bg/bg-02.svg";
import bg03 from "@/assets/img/bg/bg-03.svg";
import bg04 from "@/assets/img/bg/bg-04.svg";

export const Route = createFileRoute("/")({
  component: Dashboard,
});

/**
 * Main dashboard container component orchestrating metrics, charts, and schedules.
 * Fetches live statistics from the backend API; falls back to zeroes when unavailable.
 */
function Dashboard() {
  const { data: stats } = useDashboardStats();

  // Format numeric values for display, using live data or sensible defaults
  const doctorsValue = stats?.totalDoctors
    ? stats.totalDoctors.toLocaleString()
    : '—';
  const patientsValue = stats?.totalPatients
    ? stats.totalPatients.toLocaleString()
    : '—';
  const appointmentsValue = stats?.totalAppointments
    ? stats.totalAppointments.toLocaleString()
    : '—';
  const revenueValue = stats?.totalRevenue
    ? `$${stats.totalRevenue.toLocaleString()}`
    : '—';

  // Format trend percentages
  const formatTrend = (val: number | undefined) =>
    val !== undefined && val !== 0
      ? `${val > 0 ? '+' : ''}${val}%`
      : '0%';

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <PageHeader
        title="Admin Dashboard"
        actions={
          <div className="flex items-center gap-2">
            {/* Desktop View: Full Buttons */}
            <div className="hidden lg:flex items-center gap-2">
              <Button
                asChild
                className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95"
              >
                <Link to={"/appointments" as any}>
                  <Plus className="h-3.5 w-3.5 mr-1" />
                  New Appointment
                </Link>
              </Button>

              <Button
                asChild
                variant="outline"
                className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs"
              >
                <Link to="/clinic/doctors/doctor-schedule">
                  <CalendarClock className="h-3.5 w-3.5 mr-1" />
                  Schedule Availability
                </Link>
              </Button>
            </div>

            {/* Mobile View: Dropdown Menu */}
            <div className="lg:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-[32px] w-[32px] rounded-sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to={"/appointments" as any}>
                      <Plus className="mr-2 h-4 w-4" />
                      <span>New Appointment</span>
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild className="cursor-pointer">
                    <Link to="/clinic/doctors/doctor-schedule">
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

      {/* Row 1: Stat Summary Metric Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatSummaryCard
          title="Doctors"
          value={doctorsValue}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-primary text-white"
          trendValue={formatTrend(stats?.doctorsTrend)}
          trendType={stats?.doctorsTrend && stats.doctorsTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg01}
          chartColor="#2E37A4"
          chartData={[30, 20, 40, 25, 50, 35, 45]}
          chartType="bar-rounded"
        />
        <StatSummaryCard
          title="Patients"
          value={patientsValue}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-danger text-white"
          trendValue={formatTrend(stats?.patientsTrend)}
          trendType={stats?.patientsTrend && stats.patientsTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg02}
          chartColor="#ef1e1e"
          chartData={[10, 30, 20, 50, 40, 60, 50]}
          chartType="line"
        />
        <StatSummaryCard
          title="Appointment"
          value={appointmentsValue}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-info text-white"
          trendValue={formatTrend(stats?.appointmentsTrend)}
          trendType={stats?.appointmentsTrend && stats.appointmentsTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg03}
          chartColor="#2f80ed"
          chartData={[40, 50, 30, 60, 40, 70, 50]}
          chartType="bar-flat"
        />
        <StatSummaryCard
          title="Revenue"
          value={revenueValue}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-success text-white"
          trendValue={formatTrend(stats?.revenueTrend)}
          trendType={stats?.revenueTrend && stats.revenueTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg04}
          chartColor="#27ae60"
          chartData={[50, 40, 60, 45, 70, 60, 80]}
          chartType="line"
        />
      </div>

      {/* Row 2: Appointment Statistics Chart + Popular Doctors & Upcoming Appointments */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        {/* Left Column (8/12) */}
        <div className="xl:col-span-8 flex flex-col gap-4">
          <AppointmentStatsChart />
          <PopularDoctorsGrid />
        </div>

        {/* Right Column (4/12) */}
        <div className="xl:col-span-4 flex flex-col gap-4">
          <UpcomingAppointmentsWidget />
        </div>
      </div>

      {/* Row 3: Top 3 Departments + Doctors Schedule + Income By Treatment */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <TopDepartmentsChart />
        <DoctorsScheduleWidget />
        <IncomeByTreatmentWidget />
      </div>

      {/* Row 4: All Appointments Roster Table */}
      <div>
        <AllAppointmentsTable />
      </div>

      {/* Row 5: Top 5 Patients + Recent Transactions + Staff Leave Requests */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <TopPatientsWidget />
        <RecentTransactionsWidget />
        <LeaveRequestsWidget />
      </div>
    </div>
  );
}
