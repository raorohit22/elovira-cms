/**
 * @file PatientVitalsDashboard.tsx
 * @description Comprehensive Vitals Dashboard with health monitoring metrics, dual-axis trend chart, and vital logging modal matching patient-vitals-dashboard.html.
 *
 * @module features/patient-portal/health-tracking/components/PatientVitalsDashboard
 */

import React, { useState } from "react";
import ReactECharts from "echarts-for-react";
import { Plus, Heart, Activity, Wind, Weight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useLayoutStore } from "@/store/layout";

export const PatientVitalsDashboard: React.FC = () => {
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [heartRate, setHeartRate] = useState("78");
  const [systolic, setSystolic] = useState("120");
  const [diastolic, setDiastolic] = useState("80");
  const [oxygen, setOxygen] = useState("97");
  const [weight, setWeight] = useState("172");

  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const handleLogSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success("Vitals successfully recorded and synced with your medical record!");
    setLogModalOpen(false);
  };

  // Dual-line Trend Chart for Heart Rate & Systolic BP
  const trendOption = {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["Heart Rate (bpm)", "Systolic BP (mmHg)"],
      top: "0%",
      right: "0%",
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    grid: { left: "3%", right: "4%", bottom: "3%", top: "14%", containLabel: true },
    xAxis: {
      type: "category",
      data: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
      axisLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      splitLine: {
        lineStyle: {
          color: isDark ? "#334155" : "#e2e8f0",
          type: "dashed",
        },
      },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Heart Rate (bpm)",
        type: "line",
        smooth: true,
        data: [72, 75, 78, 74, 80, 76, 78],
        lineStyle: { color: "#e11d48", width: 2.5 },
        itemStyle: { color: "#e11d48" },
      },
      {
        name: "Systolic BP (mmHg)",
        type: "line",
        smooth: true,
        data: [118, 122, 120, 125, 119, 121, 120],
        lineStyle: { color: "#3538CD", width: 2.5 },
        itemStyle: { color: "#3538CD" },
      },
    ],
  };

  return (
    <div className="space-y-6">
      {/* Top 4 Vitals Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {/* Heart Rate */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xs bg-rose-50 dark:bg-rose-950/40 text-rose-600 flex items-center justify-center">
              <Heart className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              Normal
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
            Heart Rate
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">
            78 <span className="text-xs font-normal text-slate-400">bpm</span>
          </h2>
          <p className="text-[11px] text-slate-400 mb-0">Last logged 2 hours ago</p>
        </div>

        {/* Blood Pressure */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xs bg-indigo-50 dark:bg-indigo-950/40 text-indigo-600 flex items-center justify-center">
              <Activity className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              Normal
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
            Blood Pressure
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">
            120<span className="text-slate-400 font-normal">/</span>80 <span className="text-xs font-normal text-slate-400">mmHg</span>
          </h2>
          <p className="text-[11px] text-slate-400 mb-0">Last logged 2 hours ago</p>
        </div>

        {/* Oxygen Level */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xs bg-sky-50 dark:bg-sky-950/40 text-sky-600 flex items-center justify-center">
              <Wind className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
              Normal
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
            Oxygen Level (SPO2)
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">
            97<span className="text-xs font-normal text-slate-400">%</span>
          </h2>
          <p className="text-[11px] text-slate-400 mb-0">Last logged 2 hours ago</p>
        </div>

        {/* Weight */}
        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
          <div className="flex items-center justify-between mb-3">
            <div className="w-10 h-10 rounded-xs bg-amber-50 dark:bg-amber-950/40 text-amber-600 flex items-center justify-center">
              <Weight className="w-5 h-5" />
            </div>
            <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
              Slightly High
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 font-medium mb-1">
            Weight
          </p>
          <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mb-1">
            172 <span className="text-xs font-normal text-slate-400">lbs</span>
          </h2>
          <p className="text-[11px] text-slate-400 mb-0">Last logged yesterday</p>
        </div>
      </div>

      {/* Heart Rate & Blood Pressure Trend Chart */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs p-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0.5">
              Heart Rate &amp; Blood Pressure Trend
            </h5>
            <p className="text-xs text-slate-500 mb-0">7-day continuous home monitoring logs</p>
          </div>
          <Button
            size="sm"
            onClick={() => setLogModalOpen(true)}
            className="h-8 text-xs rounded-xs bg-primary text-white font-medium shadow-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Log Vitals
          </Button>
        </div>
        <div className="h-[320px] w-full">
          <ReactECharts option={trendOption} style={{ height: "100%", width: "100%" }} />
        </div>
      </div>

      {/* Log Vitals Modal */}
      <Dialog open={logModalOpen} onOpenChange={setLogModalOpen}>
        <DialogContent className="max-w-md rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
              Record Daily Vitals
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleLogSubmit} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Heart Rate (bpm)</Label>
                <Input
                  type="number"
                  value={heartRate}
                  onChange={(e) => setHeartRate(e.target.value)}
                  required
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Oxygen SPO2 (%)</Label>
                <Input
                  type="number"
                  value={oxygen}
                  onChange={(e) => setOxygen(e.target.value)}
                  required
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-xs">Systolic BP (mmHg)</Label>
                <Input
                  type="number"
                  value={systolic}
                  onChange={(e) => setSystolic(e.target.value)}
                  required
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
              <div>
                <Label className="text-xs">Diastolic BP (mmHg)</Label>
                <Input
                  type="number"
                  value={diastolic}
                  onChange={(e) => setDiastolic(e.target.value)}
                  required
                  className="h-8 text-xs rounded-xs mt-1"
                />
              </div>
            </div>

            <div>
              <Label className="text-xs">Current Weight (lbs)</Label>
              <Input
                type="number"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                required
                className="h-8 text-xs rounded-xs mt-1"
              />
            </div>

            <DialogFooter className="flex justify-end gap-2 pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setLogModalOpen(false)}
                className="h-8 text-xs rounded-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white"
              >
                Save Vitals
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
