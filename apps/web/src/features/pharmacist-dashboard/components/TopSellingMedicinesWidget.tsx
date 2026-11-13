/**
 * @file TopSellingMedicinesWidget.tsx
 * @description Pharmacist Dashboard top selling medicines progress leaderboard matching pharmacist-dashboard.html lines 730-785.
 *
 * @module features/pharmacist-dashboard/components/TopSellingMedicinesWidget
 */

import React from "react";
import type { TopSellingMedicineItem } from "../types";

const TOP_SELLING_DATA: TopSellingMedicineItem[] = [
  {
    id: "ts-1",
    name: "Paracetamol 500mg",
    unitsSold: 312,
    progressPercent: 88,
    barColor: "bg-primary",
  },
  {
    id: "ts-2",
    name: "Amoxicillin 250mg",
    unitsSold: 245,
    progressPercent: 70,
    barColor: "bg-emerald-500",
  },
  {
    id: "ts-3",
    name: "Cough Syrup 100ml",
    unitsSold: 198,
    progressPercent: 58,
    barColor: "bg-amber-500",
  },
  {
    id: "ts-4",
    name: "Ibuprofen 400mg",
    unitsSold: 164,
    progressPercent: 47,
    barColor: "bg-sky-500",
  },
  {
    id: "ts-5",
    name: "Insulin Vials",
    unitsSold: 96,
    progressPercent: 28,
    barColor: "bg-rose-500",
  },
];

export const TopSellingMedicinesWidget: React.FC = () => {
  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Top Selling Medicines
        </h5>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
        {TOP_SELLING_DATA.map((item) => (
          <div key={item.id}>
            <div className="flex items-center justify-between mb-1.5">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-0 truncate">
                {item.name}
              </p>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {item.unitsSold} units
              </span>
            </div>
            <div className="w-full bg-slate-100 dark:bg-slate-800 rounded-full h-1.5 overflow-hidden">
              <div
                className={`h-full rounded-full ${item.barColor}`}
                style={{ width: `${item.progressPercent}%` }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
