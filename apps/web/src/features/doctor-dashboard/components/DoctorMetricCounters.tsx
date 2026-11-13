/**
 * @file DoctorMetricCounters.tsx
 * @description 6-column metric summary tiles for Doctor Dashboard matching doctor-dashboard.html lines 636-716.
 *
 * Implements:
 * - Total Patient (658, +31% Last Week)
 * - Video Consultation (256, -21% Last Week)
 * - Rescheduled (141, +64% Last Week)
 * - Pre Visit Bookings (524, +38% Last Week)
 * - Walkin Bookings (21, +95% Last Week)
 * - Follow Ups (451, +76% Last Week)
 *
 * @module features/doctor-dashboard/components/DoctorMetricCounters
 */

import React from "react";
import {
  User,
  Video,
  CalendarClock,
  CheckSquare,
  CalendarPlus,
  RotateCw,
} from "lucide-react";

interface MetricItem {
  id: string;
  title: string;
  value: string;
  trend: string;
  trendColor: "success" | "danger";
  icon: React.ReactNode;
  iconBgClass: string;
}

const METRIC_ITEMS: MetricItem[] = [
  {
    id: "total-patient",
    title: "Total Patient",
    value: "658",
    trend: "+31% Last Week",
    trendColor: "success",
    icon: <User className="w-5 h-5 text-white" />,
    iconBgClass: "bg-primary",
  },
  {
    id: "video-consultation",
    title: "Video Consultation",
    value: "256",
    trend: "-21% Last Week",
    trendColor: "danger",
    icon: <Video className="w-5 h-5 text-white" />,
    iconBgClass: "bg-teal-500",
  },
  {
    id: "rescheduled",
    title: "Rescheduled",
    value: "141",
    trend: "+64% Last Week",
    trendColor: "success",
    icon: <CalendarClock className="w-5 h-5 text-white" />,
    iconBgClass: "bg-success",
  },
  {
    id: "pre-visit-bookings",
    title: "Pre Visit Bookings",
    value: "524",
    trend: "+38% Last Week",
    trendColor: "success",
    icon: <CheckSquare className="w-5 h-5 text-white" />,
    iconBgClass: "bg-danger",
  },
  {
    id: "walkin-bookings",
    title: "Walkin Bookings",
    value: "21",
    trend: "+95% Last Week",
    trendColor: "success",
    icon: <CalendarPlus className="w-5 h-5 text-white" />,
    iconBgClass: "bg-info",
  },
  {
    id: "follow-ups",
    title: "Follow Ups",
    value: "451",
    trend: "+76% Last Week",
    trendColor: "success",
    icon: <RotateCw className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />,
    iconBgClass: "bg-emerald-100 dark:bg-emerald-950/50",
  },
];

export const DoctorMetricCounters: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-4">
      {METRIC_ITEMS.map((item) => (
        <div
          key={item.id}
          className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4 flex flex-col justify-between"
        >
          <span
            className={`w-9 h-9 rounded-xs flex items-center justify-center shrink-0 mb-3 ${item.iconBgClass}`}
          >
            {item.icon}
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 truncate font-medium">
            {item.title}
          </p>
          <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-1.5 tracking-tight">
            {item.value}
          </h3>
          <p
            className={`text-[11px] font-semibold mb-0 truncate ${
              item.trendColor === "success"
                ? "text-emerald-600 dark:text-emerald-400"
                : "text-rose-600 dark:text-rose-400"
            }`}
          >
            {item.trend}
          </p>
        </div>
      ))}
    </div>
  );
};
