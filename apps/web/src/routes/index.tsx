/**
 * @file index.tsx
 * @description Enterprise Admin Dashboard Route orchestrator powered by live /clinic/dashboard/admin telemetry.
 * @module routes/index
 */

import { Link, Navigate } from "react-router";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { Plus, CalendarClock, MoreVertical, CalendarHeart, AlertCircle, RefreshCw } from "lucide-react";
import { useDashboardStats } from "@/lib/hooks/use-dashboard-stats";
import { usePermissions } from "@/hooks/use-permissions";
import { resolveDefaultLandingRoute } from "@/config/route-permissions";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { MemberDashboardView } from "@/features/dashboard/components/MemberDashboardView";
import { PlatformSuperAdminBanner } from "@/features/dashboard/components/PlatformSuperAdminBanner";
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

/**
 * Root dashboard entry point dispatching to SuperAdmin Platform View,
 * Organization Admin Telemetry View, Member Self-Service Workspace, or the
 * user's dedicated clinical portal landing route without issuing unauthorized API calls.
 */
export default function Dashboard() {
  const { user, hasPermission } = usePermissions();

  if (user && !user.isSuperAdmin && !hasPermission("clinic:dashboard:read")) {
    const landingRoute = resolveDefaultLandingRoute(user);
    if (landingRoute && landingRoute !== "/") {
      return <Navigate to={landingRoute} replace />;
    }
    return <MemberDashboardView />;
  }

  return <AdminDashboardContent isSuperAdmin={Boolean(user?.isSuperAdmin)} />;
}

function AdminDashboardContent({ isSuperAdmin }: { isSuperAdmin: boolean }) {
  const { data: stats, isLoading, isError, refetch } = useDashboardStats();

  const formatMetric = (value: number | undefined, prefix = ""): string => {
    if (isLoading && value === undefined) return "—";
    return `${prefix}${(value ?? 0).toLocaleString()}`;
  };

  const formatTrend = (val: number | undefined): string =>
    val !== undefined && val !== 0 ? `${val > 0 ? "+" : ""}${val}%` : "0%";

  return (
    <div className="space-y-6">
      {isSuperAdmin && <PlatformSuperAdminBanner />}

      <PageHeader
        title={isSuperAdmin ? "Platform & Organization Dashboard" : "Admin Dashboard"}
        actions={
          <div className="flex items-center gap-2">
            <div className="hidden lg:flex items-center gap-2">
              <PermissionGate permission="clinic:appointments:write">
                <Button asChild className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm text-white bg-primary hover:bg-primary/95">
                  <Link to="/receptionist-new-appointment">
                    <Plus className="h-3.5 w-3.5 mr-1" />
                    New Appointment
                  </Link>
                </Button>
              </PermissionGate>
              <PermissionGate permission="clinic:practitioners:write">
                <Button asChild variant="outline" className="h-auto px-2.5 py-1.5 text-xs font-semibold rounded-sm shadow-xs">
                  <Link to="/clinic/doctors/doctor-schedule">
                    <CalendarClock className="h-3.5 w-3.5 mr-1" />
                    Schedule Availability
                  </Link>
                </Button>
              </PermissionGate>
            </div>
            <div className="lg:hidden">
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" size="icon" className="h-[32px] w-[32px] rounded-sm">
                    <MoreVertical className="h-4 w-4" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <PermissionGate permission="clinic:appointments:write">
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link to="/receptionist-new-appointment">
                        <Plus className="mr-2 h-4 w-4" />
                        <span>New Appointment</span>
                      </Link>
                    </DropdownMenuItem>
                  </PermissionGate>
                  <PermissionGate permission="clinic:practitioners:write">
                    <DropdownMenuItem asChild className="cursor-pointer">
                      <Link to="/clinic/doctors/doctor-schedule">
                        <CalendarClock className="mr-2 h-4 w-4" />
                        <span>Schedule Availability</span>
                      </Link>
                    </DropdownMenuItem>
                  </PermissionGate>
                </DropdownMenuContent>
              </DropdownMenu>
            </div>
          </div>
        }
      />

      {isError && (
        <div className="rounded-sm border border-rose-200 bg-rose-50 dark:bg-rose-950/20 px-4 py-2.5 text-xs text-rose-700 flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Failed to load live clinic dashboard telemetry.
          </span>
          <Button size="sm" variant="outline" onClick={() => refetch()} className="h-7 text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
          </Button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatSummaryCard
          title="Doctors"
          value={formatMetric(stats?.totalDoctors)}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-primary text-white"
          trendValue={formatTrend(stats?.doctorsTrend)}
          trendType={!stats?.doctorsTrend || stats.doctorsTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg01}
          chartColor="#2E37A4"
          chartData={stats?.doctorsSparkline ?? [0, 0, 0, 0, 0, 0, 0]}
          chartType="bar-rounded"
        />
        <StatSummaryCard
          title="Patients"
          value={formatMetric(stats?.totalPatients)}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-danger text-white"
          trendValue={formatTrend(stats?.patientsTrend)}
          trendType={!stats?.patientsTrend || stats.patientsTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg02}
          chartColor="#ef1e1e"
          chartData={stats?.patientsSparkline ?? [0, 0, 0, 0, 0, 0, 0]}
          chartType="line"
        />
        <StatSummaryCard
          title="Appointment"
          value={formatMetric(stats?.totalAppointments)}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-info text-white"
          trendValue={formatTrend(stats?.appointmentsTrend)}
          trendType={!stats?.appointmentsTrend || stats.appointmentsTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg03}
          chartColor="#2f80ed"
          chartData={stats?.appointmentsSparkline ?? [0, 0, 0, 0, 0, 0, 0]}
          chartType="bar-flat"
        />
        <StatSummaryCard
          title="Revenue"
          value={formatMetric(stats?.totalRevenue, "$")}
          icon={<CalendarHeart className="h-[24px] w-[24px]" />}
          iconBgClass="bg-success text-white"
          trendValue={formatTrend(stats?.revenueTrend)}
          trendType={!stats?.revenueTrend || stats.revenueTrend >= 0 ? "up" : "down"}
          trendText="in last 7 Days"
          bgImage={bg04}
          chartColor="#27ae60"
          chartData={stats?.revenueSparkline ?? [0, 0, 0, 0, 0, 0, 0]}
          chartType="line"
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
        <div className="xl:col-span-8 flex flex-col gap-4">
          <AppointmentStatsChart />
          <PopularDoctorsGrid />
        </div>
        <div className="xl:col-span-4 flex flex-col gap-4">
          <UpcomingAppointmentsWidget />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <TopDepartmentsChart />
        <DoctorsScheduleWidget />
        <IncomeByTreatmentWidget />
      </div>

      <div>
        <AllAppointmentsTable />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <TopPatientsWidget />
        <RecentTransactionsWidget />
        <LeaveRequestsWidget />
      </div>
    </div>
  );
}
