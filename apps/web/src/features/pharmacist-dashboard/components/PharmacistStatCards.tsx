/**
 * @file PharmacistStatCards.tsx
 * @description Pharmacist Dashboard top 4 KPI stat tiles matching pharmacist-dashboard.html lines 381-461.
 *
 * Implements:
 * - Total Medicines (1,248) with primary pill icon & +12% trend.
 * - Pending Orders (36) with warning cart icon & awaiting fulfillment.
 * - Low Stock Items (18) with danger alert icon & need reordering badge.
 * - Expiring Soon (9) with info calendar icon & 30 days window badge.
 *
 * @module features/pharmacist-dashboard/components/PharmacistStatCards
 */

import React from "react";
import { Pill, ShoppingCart, AlertTriangle, CalendarClock } from "lucide-react";

export const PharmacistStatCards: React.FC = () => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* 1. Total Medicines */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 truncate">
              Total Medicines
            </p>
            <div className="flex items-center gap-1.5">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
                1,248
              </h2>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
                +12%
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <Pill className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
          In last 7 Days
        </p>
      </div>

      {/* 2. Pending Orders */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 truncate">
              Pending Orders
            </p>
            <div className="flex items-center gap-1.5">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
                36
              </h2>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
                +5%
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <ShoppingCart className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
          Awaiting Fulfillment
        </p>
      </div>

      {/* 3. Low Stock Items */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 truncate">
              Low Stock Items
            </p>
            <div className="flex items-center gap-1.5">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
                18
              </h2>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
                +3%
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
          Need Reordering
        </p>
      </div>

      {/* 4. Expiring Soon */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 truncate">
              Expiring Soon
            </p>
            <div className="flex items-center gap-1.5">
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-0">
                9
              </h2>
              <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 border border-sky-200 dark:border-sky-800">
                30 days
              </span>
            </div>
          </div>
          <div className="w-12 h-12 rounded-full bg-sky-50 dark:bg-sky-950/40 text-sky-600 dark:text-sky-400 flex items-center justify-center shrink-0">
            <CalendarClock className="w-6 h-6" />
          </div>
        </div>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
          Requires Attention
        </p>
      </div>
    </div>
  );
};
