/**
 * @file NurseLiveVitalsTable.tsx
 * @description Real-time patient vitals table matching nurse-dashboard.html lines 508-592.
 *
 * @module features/nurse-dashboard/components/NurseLiveVitalsTable
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";

interface VitalRow {
  id: string;
  patientName: string;
  avatar: string;
  ward: string;
  bed: string;
  heartRate: string;
  heartRateClass: string;
  bloodPressure: string;
  spO2: string;
  status: "Critical" | "Stable" | "Monitor";
  statusColor: string;
}

const mockVitals: VitalRow[] = [
  {
    id: "1",
    patientName: "Alberto Ripley",
    avatar: avatar06,
    ward: "ICU",
    bed: "12A",
    heartRate: "118 bpm",
    heartRateClass: "text-rose-600 font-semibold",
    bloodPressure: "150/95",
    spO2: "94%",
    status: "Critical",
    statusColor: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
  },
  {
    id: "2",
    patientName: "Susan Babin",
    avatar: avatar12,
    ward: "Ward B",
    bed: "05B",
    heartRate: "78 bpm",
    heartRateClass: "text-foreground font-semibold",
    bloodPressure: "120/80",
    spO2: "98%",
    status: "Stable",
    statusColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  },
  {
    id: "3",
    patientName: "Carol Lam",
    avatar: avatar08,
    ward: "Ward A",
    bed: "02C",
    heartRate: "102 bpm",
    heartRateClass: "text-amber-600 font-semibold",
    bloodPressure: "135/88",
    spO2: "96%",
    status: "Monitor",
    statusColor: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
];

export const NurseLiveVitalsTable: React.FC = () => {
  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold text-foreground">
          Live Patient Vitals
        </CardTitle>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-rose-500/10 text-rose-600 border border-rose-500/30">
          <span className="h-1.5 w-1.5 rounded-full bg-rose-600 animate-pulse" />
          Live
        </span>
      </CardHeader>
      <CardContent className="p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400">
              <tr>
                <th className="px-4 py-3 font-semibold">Patient</th>
                <th className="px-4 py-3 font-semibold">Bed</th>
                <th className="px-4 py-3 font-semibold">Heart Rate</th>
                <th className="px-4 py-3 font-semibold">Blood Pressure</th>
                <th className="px-4 py-3 font-semibold">SpO2</th>
                <th className="px-4 py-3 font-semibold text-right">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {mockVitals.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors"
                >
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2.5">
                      <img
                        src={row.avatar}
                        alt={row.patientName}
                        className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                      />
                      <div>
                        <Link
                          to="/nurse-patients"
                          className="font-medium text-foreground hover:text-primary transition-colors block"
                        >
                          {row.patientName}
                        </Link>
                        <span className="text-[11px] text-muted-foreground">
                          {row.ward}
                        </span>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-muted-foreground font-medium">
                    {row.bed}
                  </td>
                  <td className={cn("px-4 py-3", row.heartRateClass)}>
                    {row.heartRate}
                  </td>
                  <td className="px-4 py-3 text-muted-foreground">
                    {row.bloodPressure}
                  </td>
                  <td className="px-4 py-3 font-medium text-foreground">
                    {row.spO2}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <span
                      className={cn(
                        "inline-block px-2 py-0.5 text-[10px] font-semibold rounded-xs",
                        row.statusColor
                      )}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
};
