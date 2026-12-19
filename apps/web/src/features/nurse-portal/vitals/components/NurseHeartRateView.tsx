/**
 * @file NurseHeartRateView.tsx
 * @description Heart Rate monitoring view wired to PostgreSQL nurse telemetry.
 *
 * @module features/nurse-portal/vitals/components/NurseHeartRateView
 */

import React, { useMemo } from "react";
import { Link } from "react-router";
import { Activity, CheckCircle2, TrendingUp, AlertTriangle } from "lucide-react";
import ReactECharts from "echarts-for-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Button,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@elovira/ui";
import { useLayoutStore } from "@/store/layout";
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";
import { cn } from "@/lib/utils";

function classifyHr(bpm: number) {
  if (bpm >= 115 || bpm < 50) {
    return {
      status: "Critical" as const,
      rateClass: "text-rose-600 font-semibold",
      badgeClass: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
    };
  }
  if (bpm >= 100) {
    return {
      status: "Elevated" as const,
      rateClass: "text-amber-600 font-semibold",
      badgeClass: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
    };
  }
  return {
    status: "Normal" as const,
    rateClass: "text-foreground font-semibold",
    badgeClass: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  };
}

export const NurseHeartRateView: React.FC = () => {
  const { resolvedTheme } = useLayoutStore();
  const isDark = resolvedTheme === "dark";
  const { data: telemetry, isLoading } = useNurseTelemetry();

  const readings = useMemo(
    () =>
      (telemetry?.liveVitals ?? [])
        .filter((v) => typeof v.pulseRate === "number")
        .map((v) => ({
          id: v.id,
          patientName: v.patientName,
          bpm: v.pulseRate ?? 0,
          rate: `${v.pulseRate} bpm`,
          updated: new Date(v.recordedAt).toLocaleString(),
          ...classifyHr(v.pulseRate ?? 0),
        })),
    [telemetry],
  );

  const avgHr = readings.length
    ? Math.round(readings.reduce((s, r) => s + r.bpm, 0) / readings.length)
    : 0;
  const normalCount = readings.filter((r) => r.status === "Normal").length;
  const elevatedCount = readings.filter((r) => r.status === "Elevated").length;
  const criticalCount = readings.filter((r) => r.status === "Critical").length;

  const trend = telemetry?.vitalsTrend ?? [];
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
      data: trend.map((t) => t.label),
      axisLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: isDark ? "#1e293b" : "#f1f5f9", type: "dashed" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Avg Heart Rate",
        type: "line",
        smooth: true,
        data: trend.map((t) => t.avgPulse),
        lineStyle: { width: 3, color: "#E70D0D" },
        itemStyle: { color: "#E70D0D" },
      },
    ],
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-lg font-bold text-foreground">Heart Rate Monitoring</h1>
          <p className="text-xs text-muted-foreground">
            Ward-wide real-time cardiac rhythm &amp; pulse telemetry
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

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Avg Heart Rate</p>
              <h2 className="text-xl font-bold text-foreground">
                {avgHr} <span className="text-xs font-normal text-muted-foreground">bpm</span>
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
              <h2 className="text-xl font-bold text-foreground">{normalCount}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-emerald-500/30 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Elevated</p>
              <h2 className="text-xl font-bold text-foreground">{elevatedCount}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-amber-500/30 text-amber-600 flex items-center justify-center">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Critical</p>
              <h2 className="text-xl font-bold text-foreground">{criticalCount}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-rose-500/30 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardHeader className="flex flex-row items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Ward Average Heart Rate (7 Days)
          </CardTitle>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-rose-500/10 text-rose-600 border border-rose-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
            Live
          </span>
        </CardHeader>
        <CardContent className="pt-4">
          <ReactECharts option={chartOption} style={{ height: "260px", width: "100%" }} />
        </CardContent>
      </Card>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs overflow-hidden">
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Patient Heart Rate Readings
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <Table className="text-xs">
            <TableHeader className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <TableRow className="hover:bg-transparent">
                <TableHead className="px-4 py-3 h-auto font-semibold">Patient</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Heart Rate</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold">Recorded At</TableHead>
                <TableHead className="px-4 py-3 h-auto font-semibold text-right">Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody className="divide-y divide-slate-100 dark:divide-slate-800">
              {readings.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={4} className="px-4 py-6 text-center text-muted-foreground">
                    {isLoading ? "Loading heart rate telemetry..." : "No heart rate readings recorded."}
                  </TableCell>
                </TableRow>
              ) : (
                readings.map((r) => (
                  <TableRow key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                    <TableCell className="px-4 py-3 font-semibold text-foreground">{r.patientName}</TableCell>
                    <TableCell className={cn("px-4 py-3", r.rateClass)}>{r.rate}</TableCell>
                    <TableCell className="px-4 py-3 text-muted-foreground">{r.updated}</TableCell>
                    <TableCell className="px-4 py-3 text-right">
                      <span className={cn("inline-block px-2 py-0.5 text-[10px] font-semibold rounded-xs", r.badgeClass)}>
                        {r.status}
                      </span>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
