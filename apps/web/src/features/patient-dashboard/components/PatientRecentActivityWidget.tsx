/**
 * @file PatientRecentActivityWidget.tsx
 * @description Patient Dashboard widget showing clinical history and home monitoring timeline matching patient-dashboard.html lines 715-756.
 *
 * @module features/patient-dashboard/components/PatientRecentActivityWidget
 */

import React from "react";
import type { PatientActivityItem } from "../types";

const RECENT_ACTIVITIES: PatientActivityItem[] = [
  {
    id: "act-1",
    title: "Appointment with Primary Care Physician",
    description: "",
    time: "24 Mar 2025, 10:55 AM",
    color: "success",
  },
  {
    id: "act-2",
    title: "Blood Pressure Check",
    description: "(Home Monitoring)",
    time: "24 Apr 2025, 11:00 AM",
    color: "danger",
  },
  {
    id: "act-3",
    title: "Physical Therapy Session",
    description: "Knee strengthening exercises",
    time: "24 Apr 2025, 11:00 AM",
    color: "warning",
  },
  {
    id: "act-4",
    title: "Discuss dietary changes",
    description: "to manage blood sugar levels and weight",
    time: "24 Apr 2025, 11:00 AM",
    color: "info",
  },
];

export const PatientRecentActivityWidget: React.FC = () => {
  const getDotClass = (color: PatientActivityItem["color"]) => {
    switch (color) {
      case "success":
        return "bg-emerald-500 ring-emerald-100 dark:ring-emerald-950/40";
      case "danger":
        return "bg-rose-500 ring-rose-100 dark:ring-rose-950/40";
      case "warning":
        return "bg-amber-500 ring-amber-100 dark:ring-amber-950/40";
      case "info":
        return "bg-sky-500 ring-sky-100 dark:ring-sky-950/40";
      default:
        return "bg-slate-400 ring-slate-100";
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Recent Activity
        </h5>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        {RECENT_ACTIVITIES.map((act) => (
          <div key={act.id} className="flex items-start">
            <div className="mr-3 mt-1 shrink-0">
              <span
                className={`block w-2.5 h-2.5 rounded-full ring-4 ${getDotClass(act.color)}`}
              />
            </div>
            <div className="min-w-0">
              <p className="text-xs text-slate-900 dark:text-slate-100 mb-0.5 leading-snug">
                <span className="font-semibold">{act.title}</span>{" "}
                {act.description && (
                  <span className="text-slate-600 dark:text-slate-400">
                    {act.description}
                  </span>
                )}
              </p>
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mb-0">
                {act.time}
              </p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
