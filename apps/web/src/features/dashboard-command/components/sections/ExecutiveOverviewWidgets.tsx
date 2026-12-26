/**
 * @fileoverview Section A: Executive Overview Command KPI Strip & Operational Summary
 * @module features/dashboard-command/components/sections/ExecutiveOverviewWidgets
 */

import type { UnifiedExecutiveSection } from '@elovira/contracts';
import { Badge, Card, CardContent } from '@elovira/ui';
import { AnimatedIcon } from '@elovira/ui/icons';
import { StatSummaryCard } from '@/components/dashboard/StatSummaryCard';

export interface ExecutiveKpisWidgetProps {
  data?: UnifiedExecutiveSection;
}

export function ExecutiveKpisWidget({ data }: ExecutiveKpisWidgetProps) {
  const kpis = data?.adminTelemetry?.kpis;
  const formatSpark = (arr?: number[]) => (arr && arr.length > 0 ? arr : [0, 0, 0, 0, 0, 0, 0]);
  const formatTrend = (pct?: number) => {
    const val = pct ?? 0;
    return `${val >= 0 ? '+' : ''}${val.toFixed(1)}%`;
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatSummaryCard
          title="Registered Patients"
          value={(data?.patientsCount ?? kpis?.patients.value ?? 0).toLocaleString()}
          trendValue={formatTrend(kpis?.patients.trendPercent)}
          trendType={(kpis?.patients.trendPercent ?? 0) >= 0 ? 'up' : 'down'}
          trendText={`+${(data?.newPatientsInRange ?? 0).toLocaleString()} in selected range`}
          icon={<AnimatedIcon name="patients" size={22} />}
          iconBgClass="bg-primary/10 border border-primary/20"
          chartColor="#2563EB"
          chartType="bar-rounded"
          chartData={formatSpark(kpis?.patients.sparkline)}
        />

        <StatSummaryCard
          title="Appointments (Range)"
          value={(data?.appointmentsInRange ?? kpis?.appointments.value ?? 0).toLocaleString()}
          trendValue={formatTrend(kpis?.appointments.trendPercent)}
          trendType={(kpis?.appointments.trendPercent ?? 0) >= 0 ? 'up' : 'down'}
          trendText={`${(data?.todayAppointments ?? 0).toLocaleString()} scheduled today`}
          icon={<AnimatedIcon name="appointments" size={22} />}
          iconBgClass="bg-sky-500/10 border border-sky-500/20"
          chartColor="#0284c7"
          chartType="bar-flat"
          chartData={formatSpark(kpis?.appointments.sparkline)}
        />

        <StatSummaryCard
          title="Net Revenue Collected"
          value={`$${(data?.netRevenue ?? kpis?.revenue.value ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          trendValue={formatTrend(kpis?.revenue.trendPercent)}
          trendType={(kpis?.revenue.trendPercent ?? 0) >= 0 ? 'up' : 'down'}
          trendText={`$${(data?.outstandingAmount ?? 0).toLocaleString()} outstanding invoices`}
          icon={<AnimatedIcon name="accounts" size={22} />}
          iconBgClass="bg-emerald-500/10 border border-emerald-500/20"
          chartColor="#059669"
          chartType="line"
          chartData={formatSpark(kpis?.revenue.sparkline)}
        />

        <StatSummaryCard
          title="Active Doctors & Staff"
          value={`${(data?.doctorsCount ?? kpis?.doctors.value ?? 0).toLocaleString()} / ${(data?.activeStaffCount ?? 0).toLocaleString()}`}
          trendValue={formatTrend(kpis?.doctors.trendPercent)}
          trendType={(kpis?.doctors.trendPercent ?? 0) >= 0 ? 'up' : 'down'}
          trendText={`${(data?.waitingQueueCount ?? 0).toLocaleString()} waiting · ${(data?.pendingLabOrders ?? 0).toLocaleString()} open labs`}
          icon={<AnimatedIcon name="doctors" size={22} />}
          iconBgClass="bg-indigo-500/10 border border-indigo-500/20"
          chartColor="#7c3aed"
          chartType="bar-rounded"
          chartData={formatSpark(kpis?.doctors.sparkline)}
        />
      </div>

      <Card className="rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
        <CardContent className="flex flex-wrap items-center justify-between gap-3 p-3.5 text-xs">
          <span className="font-semibold text-slate-700 dark:text-slate-200">
            Outpatient Appointment Status Breakdown (Filtered Range)
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="rounded-xs border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950/30 dark:text-emerald-400">
              Completed: {(data?.completedAppointments ?? 0).toLocaleString()}
            </Badge>
            <Badge variant="outline" className="rounded-xs border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-900 dark:bg-sky-950/30 dark:text-sky-400">
              Pending / Confirmed: {(data?.pendingAppointments ?? 0).toLocaleString()}
            </Badge>
            <Badge variant="outline" className="rounded-xs border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-900 dark:bg-rose-950/30 dark:text-rose-400">
              Cancelled: {(data?.cancelledAppointments ?? 0).toLocaleString()}
            </Badge>
            <Badge variant="outline" className="rounded-xs border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-900 dark:bg-amber-950/30 dark:text-amber-400">
              No-Show: {(data?.noShowAppointments ?? 0).toLocaleString()}
            </Badge>
            <Badge variant="outline" className="rounded-xs">
              Refunds: ${(data?.refundsAmount ?? 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </Badge>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
