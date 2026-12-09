/**
 * @file NurseLiveVitalsTable.tsx
 * @description Live patient vitals & threshold status table backed by /clinic/dashboard/nurse.
 * @module features/nurse-dashboard/components/NurseLiveVitalsTable
 */

import React from "react";
import { withSearch } from "@/router/navigation";
import { Link } from "react-router";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { cn } from "@/lib/utils";
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";

const STATUS_CLASS: Record<"Critical" | "Monitor" | "Stable", string> = {
  Critical: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
  Monitor: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  Stable: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
};

export const NurseLiveVitalsTable: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const rows = telemetry?.liveVitals ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">Live Patient Vitals</CardTitle>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-rose-500/10 text-rose-600 border border-rose-500/30">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
          Live
        </span>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading live vitals...
          </div>
        ) : rows.length === 0 ? (
          <div className="py-10 text-center text-xs text-muted-foreground">No clinical vitals recorded yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Heart Rate</th>
                  <th className="px-4 py-3 font-semibold">Blood Pressure</th>
                  <th className="px-4 py-3 font-semibold">SpO2</th>
                  <th className="px-4 py-3 font-semibold">Temp</th>
                  <th className="px-4 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {rows.map((v) => (
                  <tr key={v.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-semibold">
                      <Link to={withSearch("/clinic/patients/patient-details", { id: v.patientId })} className="hover:text-primary">
                        {v.patientName}
                      </Link>
                    </td>
                    <td className="px-4 py-3">{v.pulseRate ? `${v.pulseRate} bpm` : "—"}</td>
                    <td className="px-4 py-3">{v.bpSystolic ? `${v.bpSystolic}/${v.bpDiastolic ?? ""}` : "—"}</td>
                    <td className="px-4 py-3">{v.spo2Percent ? `${v.spo2Percent}%` : "—"}</td>
                    <td className="px-4 py-3">{v.temperatureCelsius ? `${v.temperatureCelsius}°C` : "—"}</td>
                    <td className="px-4 py-3 text-right">
                      <span className={cn("px-2 py-0.5 rounded-xs text-[10px] font-semibold", STATUS_CLASS[v.status])}>
                        {v.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
