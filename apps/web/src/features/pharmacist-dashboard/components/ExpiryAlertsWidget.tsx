/**
 * @file ExpiryAlertsWidget.tsx
 * @description Pharmacist Dashboard drug expiration warnings widget matching pharmacist-dashboard.html lines 627-665.
 *
 * @module features/pharmacist-dashboard/components/ExpiryAlertsWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import type { ExpiryAlertItem } from "../types";

const ALERTS_DATA: ExpiryAlertItem[] = [
  {
    id: "exp-1",
    medicineName: "Amoxicillin 250mg",
    batchNumber: "Batch #AX2201",
    daysRemaining: 5,
    badgeText: "5 Days",
    badgeType: "danger",
  },
  {
    id: "exp-2",
    medicineName: "Cough Syrup 100ml",
    batchNumber: "Batch #CS0091",
    daysRemaining: 14,
    badgeText: "14 Days",
    badgeType: "warning",
  },
  {
    id: "exp-3",
    medicineName: "Insulin Vials",
    batchNumber: "Batch #IN0045",
    daysRemaining: 28,
    badgeText: "28 Days",
    badgeType: "info",
  },
  {
    id: "exp-4",
    medicineName: "Ibuprofen",
    batchNumber: "Batch #IN0042",
    daysRemaining: 12,
    badgeText: "12 Days",
    badgeType: "warning",
  },
];

export const ExpiryAlertsWidget: React.FC = () => {
  const getBadge = (type: ExpiryAlertItem["badgeType"], text: string) => {
    switch (type) {
      case "danger":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            {text}
          </span>
        );
      case "warning":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            {text}
          </span>
        );
      case "info":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
            {text}
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Expiry Alerts
        </h5>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-3">
        <div className="space-y-3">
          {ALERTS_DATA.map((alt) => (
            <div
              key={alt.id}
              className="flex items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800 last:border-none last:pb-0"
            >
              <div>
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                  {alt.medicineName}
                </h6>
                <p className="text-[11px] text-slate-400 mb-0">
                  {alt.batchNumber}
                </p>
              </div>
              {getBadge(alt.badgeType, alt.badgeText)}
            </div>
          ))}
        </div>

        <Link
          to="/pharmacist-expiry-alerts"
          className="mt-3 block text-center py-2 px-3 rounded-xs text-xs font-semibold bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 transition-colors border border-slate-200 dark:border-slate-700"
        >
          View All Alerts
        </Link>
      </div>
    </div>
  );
};
