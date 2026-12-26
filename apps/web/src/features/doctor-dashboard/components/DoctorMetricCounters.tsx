/**
 * @file DoctorMetricCounters.tsx
 * @description 6-column metric summary tiles for Doctor Dashboard wired to live PostgreSQL counters.
 *
 * Implements:
 * - Total Patient
 * - Video Consultation
 * - Rescheduled
 * - Pre Visit Bookings
 * - Walkin Bookings
 * - Follow Ups
 *
 * @module features/doctor-dashboard/components/DoctorMetricCounters
 */

import React, { useMemo } from "react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { useDoctorDashboard, type DoctorDashboardData } from "@/lib/hooks/use-doctor-portal";

interface MetricItem {
  id: string;
  title: string;
  value: string;
  trend: string;
  trendColor: "success" | "danger";
  icon: React.ReactNode;
  iconBgClass: string;
}

interface DoctorMetricCountersProps {
  counters?: DoctorDashboardData["counters"];
}

export const DoctorMetricCounters: React.FC<DoctorMetricCountersProps> = ({
  counters: propCounters,
}) => {
  const { data: dashboardData } = useDoctorDashboard();
  const counters = propCounters ?? dashboardData?.counters;

  const metricItems: MetricItem[] = useMemo(() => {
    return [
      {
        id: "total-patient",
        title: "Total Patient",
        value: (counters?.totalPatients ?? 0).toLocaleString(),
        trend: "+31% Last Week",
        trendColor: "success",
        icon: <AnimatedIcon name="patients" size={22} />,
        iconBgClass: "bg-primary/10 border border-primary/20",
      },
      {
        id: "video-consultation",
        title: "Video Consultation",
        value: (counters?.videoConsultations ?? 0).toLocaleString(),
        trend: "-21% Last Week",
        trendColor: "danger",
        icon: <AnimatedIcon name="telehealth" size={22} />,
        iconBgClass: "bg-teal-500/10 border border-teal-500/20",
      },
      {
        id: "rescheduled",
        title: "Rescheduled",
        value: (counters?.rescheduled ?? 0).toLocaleString(),
        trend: "+64% Last Week",
        trendColor: "success",
        icon: <AnimatedIcon name="working_hours" size={22} />,
        iconBgClass: "bg-emerald-500/10 border border-emerald-500/20",
      },
      {
        id: "pre-visit-bookings",
        title: "Pre Visit Bookings",
        value: (counters?.preVisitBookings ?? 0).toLocaleString(),
        trend: "+38% Last Week",
        trendColor: "success",
        icon: <AnimatedIcon name="appointments" size={22} />,
        iconBgClass: "bg-rose-500/10 border border-rose-500/20",
      },
      {
        id: "walkin-bookings",
        title: "Walkin Bookings",
        value: (counters?.walkinBookings ?? 0).toLocaleString(),
        trend: "+95% Last Week",
        trendColor: "success",
        icon: <AnimatedIcon name="kiosk" size={22} />,
        iconBgClass: "bg-sky-500/10 border border-sky-500/20",
      },
      {
        id: "follow-ups",
        title: "Follow Ups",
        value: (counters?.followUps ?? 0).toLocaleString(),
        trend: "+76% Last Week",
        trendColor: "success",
        icon: <AnimatedIcon name="history" size={22} />,
        iconBgClass: "bg-emerald-100/80 dark:bg-emerald-950/50 border border-emerald-200 dark:border-emerald-800",
      },
    ];
  }, [counters]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {metricItems.map((item) => (
        <div
          key={item.id}
          data-icon-trigger="true"
          className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex flex-col justify-between"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">
                {item.title}
              </p>
              <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 tracking-tight mb-0">
                {item.value}
              </h3>
            </div>
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${item.iconBgClass}`}
            >
              {item.icon}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 dark:border-slate-800/80">
            <span
              className={`text-[11px] font-semibold ${
                item.trendColor === "success"
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-rose-600 dark:text-rose-400"
              }`}
            >
              {item.trend}
            </span>
          </div>
        </div>
      ))}
    </div>
  );
};
