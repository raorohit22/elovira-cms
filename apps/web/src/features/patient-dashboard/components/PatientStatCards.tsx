/**
 * @file PatientStatCards.tsx
 * @description Patient Dashboard top KPI stat tiles with ECharts sparklines matching patient-dashboard.html lines 468-546.
 *
 * Implements:
 * - Total Appointments card with primary calendar icon and +95% trend.
 * - Online Consultations card with danger users icon and -15% trend.
 * - Blood Pressure card with 89 g/dl readout and smooth gradient area sparkline (s-col-8).
 * - Heart Rate card with 87 bpm readout and smooth gradient area sparkline (s-col-9).
 *
 * @module features/patient-dashboard/components/PatientStatCards
 */

import React from "react";
import ReactECharts from "echarts-for-react";
import { CalendarHeart, Users } from "lucide-react";

export const PatientStatCards: React.FC = () => {
  // Sparkline configuration for Blood Pressure (s-col-8)
  const bpSparklineOption = {
    grid: { left: 0, right: 0, top: 4, bottom: 0 },
    xAxis: {
      type: "category",
      show: false,
      data: ["1", "2", "3", "4", "5", "6", "7"],
    },
    yAxis: { type: "value", show: false },
    series: [
      {
        data: [22, 35, 30, 40, 28, 45, 40],
        type: "line",
        smooth: true,
        showSymbol: false,
        lineStyle: { color: "#3538CD", width: 2 },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(53, 56, 205, 0.4)" },
              { offset: 1, color: "rgba(53, 56, 205, 0.0)" },
            ],
          },
        },
      },
    ],
    tooltip: { show: false },
  };

  // Sparkline configuration for Heart Rate (s-col-9)
  const hrSparklineOption = {
    grid: { left: 0, right: 0, top: 4, bottom: 0 },
    xAxis: {
      type: "category",
      show: false,
      data: ["1", "2", "3", "4", "5", "6", "7", "8", "9", "10"],
    },
    yAxis: { type: "value", show: false },
    series: [
      {
        data: [10, 20, 15, 25, 18, 30, 28, 35, 32, 38],
        type: "line",
        smooth: true,
        showSymbol: false,
        lineStyle: { color: "#007BFF", width: 2 },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(0, 123, 255, 0.5)" },
              { offset: 1, color: "rgba(0, 123, 255, 0.0)" },
            ],
          },
        },
      },
    ],
    tooltip: { show: false },
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {/* 1. Total Appointments */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center mb-4">
          <div className="w-11 h-11 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0">
            <CalendarHeart className="w-5 h-5" />
          </div>
          <div className="ml-3 truncate">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-0.5 truncate">
              Total Appointments
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-0">
              24
            </h3>
          </div>
        </div>
        <div className="flex items-center">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 mr-2">
            +95%
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
            in last 7 Days
          </p>
        </div>
      </div>

      {/* 2. Online Consultations */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center mb-4">
          <div className="w-11 h-11 rounded-full bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
          <div className="ml-3 truncate">
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-0.5 truncate">
              Online Consultations
            </p>
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mb-0">
              36
            </h3>
          </div>
        </div>
        <div className="flex items-center">
          <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800 mr-2">
            -15%
          </span>
          <p className="text-xs text-slate-500 dark:text-slate-400 mb-0">
            in last 7 Days
          </p>
        </div>
      </div>

      {/* 3. Blood Pressure */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 truncate">
              Blood Pressure
            </p>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              +95%
            </span>
          </div>
          <div className="flex items-baseline">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mr-1 mb-0">
              89
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">g/dl</span>
          </div>
        </div>
        <div className="h-9 w-full">
          <ReactECharts
            option={bpSparklineOption}
            style={{ height: "100%", width: "100%" }}
          />
        </div>
      </div>

      {/* 4. Heart Rate */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs flex flex-col justify-between">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1 truncate">
              Heart Rate
            </p>
            <span className="inline-flex items-center px-1.5 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              +95%
            </span>
          </div>
          <div className="flex items-baseline">
            <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100 mr-1 mb-0">
              87
            </h3>
            <span className="text-xs text-slate-500 dark:text-slate-400">bpm</span>
          </div>
        </div>
        <div className="h-9 w-full">
          <ReactECharts
            option={hrSparklineOption}
            style={{ height: "100%", width: "100%" }}
          />
        </div>
      </div>
    </div>
  );
};
