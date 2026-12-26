/**
 * @file PatientReportStatsCards.tsx
 * @description Summary KPI cards for Patients Report with corner decorative SVGs matching lines 1265-1338 in patient-report.html.
 *
 * Implements:
 * - 4 summary KPI metric cards: Total Patients, New Patients, Appointment Booked, Returning Patients
 * - Vector corner background illustrations (widget-bg-09.svg to widget-bg-12.svg)
 * - Rounded full avatar icon badges with authentic color palettes
 * - Month-over-month trend indicators (+5.62%, +11.4%, +8.52%, -7.45%)
 * - Standardized design tokens: rounded-xs cards, shadow-xs, border-slate-200
 *
 * @module features/administration/reports/components/PatientReportStatsCards
 */

import React from "react";
import { ArrowUpRight, ArrowDownRight } from "lucide-react";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import type { PatientReportKPICardData } from "../types/patient-report";

export interface PatientReportStatsCardsProps {
  cards: PatientReportKPICardData[];
}

export const PatientReportStatsCards: React.FC<PatientReportStatsCardsProps> = ({
  cards,
}) => {
  const getIconKey = (scheme: string): EloviraIconKey => {
    switch (scheme) {
      case "primary":
        return "patients";
      case "success":
        return "inbox_requests";
      case "warning":
        return "appointments";
      case "danger":
        return "reviews";
      default:
        return "patients";
    }
  };

  const getAvatarBg = (scheme: string) => {
    switch (scheme) {
      case "primary":
        return "bg-primary/10 border border-primary/20 shadow-xs";
      case "success":
        return "bg-emerald-500/10 border border-emerald-500/20 shadow-xs";
      case "warning":
        return "bg-amber-500/10 border border-amber-500/20 shadow-xs";
      case "danger":
        return "bg-rose-500/10 border border-rose-500/20 shadow-xs";
      default:
        return "bg-primary/10 border border-primary/20 shadow-xs";
    }
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        return (
          <div
            key={card.title}
            data-icon-trigger="true"
            className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs relative overflow-hidden flex flex-col justify-between hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
          >
            {/* Corner Decorative Vector Background */}
            <img
              src={card.bgImage}
              alt=""
              className="absolute end-0 bottom-0 pointer-events-none opacity-90 dark:opacity-20 z-0"
            />

            <div className="relative z-10">
              {/* Top Row: Label/Value on Left, Full-Circle Avatar on Right */}
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mb-1 font-medium truncate">
                    {card.title}
                  </p>
                  <h6 className="text-xl font-bold text-slate-900 dark:text-white leading-tight">
                    {card.count}
                  </h6>
                </div>

                <span
                  className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${getAvatarBg(
                    card.colorScheme
                  )}`}
                >
                  <AnimatedIcon name={getIconKey(card.colorScheme)} size={24} />
                </span>
              </div>

              {/* Bottom Row: Trend comparison border-top */}
              <div className="border-t border-slate-100 dark:border-slate-800 pt-2 mt-2 text-xs flex items-center text-slate-500 dark:text-slate-400">
                {card.isPositive ? (
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold inline-flex items-center gap-0.5 mr-1">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    {card.trendPercentage}
                  </span>
                ) : (
                  <span className="text-rose-600 dark:text-rose-400 font-semibold inline-flex items-center gap-0.5 mr-1">
                    <ArrowDownRight className="w-3.5 h-3.5" />
                    {card.trendPercentage}
                  </span>
                )}
                <span>from last month</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
};
