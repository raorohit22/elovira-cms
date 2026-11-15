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
import {
  User,
  Video,
  CalendarClock,
  CheckSquare,
  CalendarPlus,
  RotateCw,
} from "lucide-react";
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
        icon: <User className="w-5 h-5 text-white" />,
        iconBgClass: "bg-primary",
      },
      {
        id: "video-consultation",
        title: "Video Consultation",
        value: (counters?.videoConsultations ?? 0).toLocaleString(),
        trend: "-21% Last Week",
        trendColor: "danger",
        icon: <Video className="w-5 h-5 text-white" />,
        iconBgClass: "bg-teal-500",
      },
      {
        id: "rescheduled",
        title: "Rescheduled",
        value: (counters?.rescheduled ?? 0).toLocaleString(),
        trend: "+64% Last Week",
        trendColor: "success",
        icon: <CalendarClock className="w-5 h-5 text-white" />,
        iconBgClass: "bg-success",
      },
      {
        id: "pre-visit-bookings",
        title: "Pre Visit Bookings",
        value: (counters?.preVisitBookings ?? 0).toLocaleString(),
        trend: "+38% Last Week",
        trendColor: "success",
        icon: <CheckSquare className="w-5 h-5 text-white" />,
        iconBgClass: "bg-danger",
      },
      {
        id: "walkin-bookings",
        title: "Walkin Bookings",
        value: (counters?.walkinBookings ?? 0).toLocaleString(),
        trend: "+95% Last Week",
        trendColor: "success",
        icon: <CalendarPlus className="w-5 h-5 text-white" />,
        iconBgClass: "bg-info",
      },
      {
        id: "follow-ups",
        title: "Follow Ups",
        value: (counters?.followUps ?? 0).toLocaleString(),
        trend: "+76% Last Week",
        trendColor: "success",
        icon: <RotateCw className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
        iconBgClass: "bg-emerald-100 dark:bg-emerald-950/50",
      },
    ];
  }, [counters]);

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {metricItems.map((item) => (
        <div
          key={item.id}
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
