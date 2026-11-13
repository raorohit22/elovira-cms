/**
 * @file NurseOxygenLevelView.tsx
 * @description Pulse Oximetry and SpO2 monitoring view matching oxygen-level.html.
 *
 * @module features/nurse-portal/vitals/components/NurseOxygenLevelView
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Activity, CheckCircle2, TrendingDown, AlertTriangle } from "lucide-react";
import ReactECharts from "echarts-for-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useLayoutStore } from "@/store/layout";
import { cn } from "@/lib/utils";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar22 from "@/assets/img/profiles/avatar-22.jpg";

interface O2Reading {
  id: string;
  patientName: string;
  avatar: string;
  bed: string;
  spo2: string;
  spo2Class: string;
  category: "Critical" | "Low Saturation" | "Normal";
  updated: string;
  badgeClass: string;
}

const mockO2: O2Reading[] = [
  {
    id: "1",
    patientName: "Alberto Ripley",
    avatar: avatar06,
    bed: "12A",
    spo2: "89%",
    spo2Class: "text-rose-600 font-semibold",
    category: "Critical",
    updated: "1 min ago",
    badgeClass: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
  },
  {
    id: "2",
    patientName: "Carol Lam",
    avatar: avatar08,
    bed: "02C",
    spo2: "93%",
    spo2Class: "text-amber-600 font-semibold",
    category: "Low Saturation",
    updated: "4 min ago",
    badgeClass: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
  {
    id: "3",
    patientName: "Susan Babin",
    avatar: avatar12,
    bed: "05B",
    spo2: "98%",
    spo2Class: "text-foreground font-semibold",
    category: "Normal",
    updated: "6 min ago",
    badgeClass: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  },
  {
    id: "4",
    patientName: "Marsha Noland",
    avatar: avatar22,
    bed: "07D",
    spo2: "99%",
    spo2Class: "text-foreground font-semibold",
    category: "Normal",
    updated: "8 min ago",
    badgeClass: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  },
];

export const NurseOxygenLevelView: React.FC = () => {
  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  const chartOption = {
    tooltip: {
      trigger: "axis",
      backgroundColor: isDark ? "#1e293b" : "#ffffff",
      borderColor: isDark ? "#334155" : "#e2e8f0",
      textStyle: { color: isDark ? "#f8fafc" : "#0f172a", fontSize: 12 },
    },
    grid: { left: "3%", right: "3%", bottom: "3%", top: "8%", containLabel: true },
    xAxis: {
      type: "category",
      data: ["8PM", "9PM", "10PM", "11PM", "12AM", "1AM", "2AM", "3AM", "4AM", "5AM", "6AM", "7AM"],
      axisLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      min: 80,
      max: 100,
      splitLine: { lineStyle: { color: isDark ? "#1e293b" : "#f1f5f9", type: "dashed" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11, formatter: "{value}%" },
    },
    series: [
      {
        name: "Avg SpO2",
        type: "line",
        smooth: true,
        data: [97, 97, 96, 95, 93, 91, 89, 92, 94, 96, 97, 97],
        lineStyle: { width: 2, color: "#3550DC" },
        areaStyle: {
          color: {
            type: "linear",
            x: 0,
            y: 0,
            x2: 0,
            y2: 1,
            colorStops: [
              { offset: 0, color: "rgba(53, 80, 220, 0.4)" },
              { offset: 1, color: "rgba(53, 80, 220, 0.05)" },
            ],
          },
        },
        itemStyle: { color: "#3550DC" },
      },
    ],
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Oxygen Level Monitoring</h1>
          <p className="text-xs text-muted-foreground">
            Continuous blood oxygen saturation (SpO2) oximetry readings
          </p>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
        >
          <Link to="/nurse-critical-alerts">
            <AlertTriangle className="h-3.5 w-3.5 mr-1 text-rose-600" />
            Critical Alerts
          </Link>
        </Button>
      </div>

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg SpO2</p>
              <h2 className="text-xl font-bold text-foreground">
                96<span className="text-sm font-normal text-muted-foreground">%</span>
              </h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-primary/30 text-primary flex items-center justify-center">
              <Activity className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Normal Range</p>
              <h2 className="text-xl font-bold text-foreground">36</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-emerald-500/30 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Low Saturation</p>
              <h2 className="text-xl font-bold text-foreground">5</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-amber-500/30 text-amber-600 flex items-center justify-center">
              <TrendingDown className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Critical</p>
              <h2 className="text-xl font-bold text-foreground">1</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-rose-500/30 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Chart */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Ward Average Oxygen Saturation (Last 12 Hours)
          </CardTitle>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-blue-500/10 text-blue-600 border border-blue-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-600 animate-pulse" />
            Live
          </span>
        </CardHeader>
        <CardContent className="pt-4">
          <ReactECharts option={chartOption} style={{ height: "260px", width: "100%" }} />
        </CardContent>
      </Card>

      {/* Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Patient Oxygen Saturation Readings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Bed</th>
                  <th className="px-4 py-3 font-semibold">SpO2 Level</th>
                  <th className="px-4 py-3 font-semibold">Last Updated</th>
                  <th className="px-4 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {mockO2.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img src={r.avatar} alt={r.patientName} className="h-8 w-8 rounded-full object-cover flex-shrink-0" />
                        <span className="font-semibold text-foreground">{r.patientName}</span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-muted-foreground font-medium">{r.bed}</td>
                    <td className={cn("px-4 py-3", r.spo2Class)}>{r.spo2}</td>
                    <td className="px-4 py-3 text-muted-foreground">{r.updated}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn("inline-block px-2 py-0.5 text-[10px] font-semibold rounded-xs", r.badgeClass)}>
                        {r.category}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
