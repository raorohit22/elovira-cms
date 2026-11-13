/**
 * @file IncomeByTreatmentWidget.tsx
 * @description Revenue breakdown by clinical treatment category matching index.html.
 *
 * @module components/dashboard/IncomeByTreatmentWidget
 */

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface TreatmentRevenue {
  treatment: string;
  appointmentsCount: string;
  revenue: string;
}

const TREATMENTS: TreatmentRevenue[] = [
  { treatment: "Cardiology", appointmentsCount: "4,556 Appointments", revenue: "$5,985" },
  { treatment: "Radiology", appointmentsCount: "4,125 Appointments", revenue: "$5,194" },
  { treatment: "Dental Surgery", appointmentsCount: "1,796 Appointments", revenue: "$2,716" },
  { treatment: "Orthopaedics", appointmentsCount: "3,827 Appointments", revenue: "$4,682" },
  { treatment: "General Medicine", appointmentsCount: "9,894 Appointments", revenue: "$9,450" },
];

export const IncomeByTreatmentWidget: React.FC = () => {
  const [period, setPeriod] = useState<string>("Weekly");

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Income By Treatment
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-28 rounded-xs">
            <DropdownMenuItem onClick={() => setPeriod("Weekly")} className="text-xs cursor-pointer">
              Weekly
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("Monthly")} className="text-xs cursor-pointer">
              Monthly
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => setPeriod("Yearly")} className="text-xs cursor-pointer">
              Yearly
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Body List */}
      <div className="p-4 space-y-3.5 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {TREATMENTS.map((item, index) => (
          <div
            key={item.treatment}
            className={`flex items-center justify-between gap-3 ${
              index > 0 ? "pt-3" : ""
            }`}
          >
            <div>
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                {item.treatment}
              </p>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {item.appointmentsCount}
              </p>
            </div>
            <h6 className="text-xs font-bold text-slate-900 dark:text-slate-100 font-mono">
              {item.revenue}
            </h6>
          </div>
        ))}
      </div>
    </div>
  );
};
