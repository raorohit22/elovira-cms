/**
 * @file RecentPrescriptionsTable.tsx
 * @description Live pharmacist prescription queue backed by /clinic/dashboard/pharmacist.
 * @module features/pharmacist-dashboard/components/RecentPrescriptionsTable
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const RecentPrescriptionsTable: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const prescriptions = telemetry?.recentPrescriptions ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Recent Prescriptions Queue</CardTitle>
        <Button asChild variant="outline" size="sm" className="h-7 text-xs">
          <Link to="/pharmacy/medicines">Dispensary</Link>
        </Button>
      </CardHeader>
      <CardContent className="p-0">
        {isLoading ? (
          <div className="py-10 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading prescriptions...
          </div>
        ) : prescriptions.length === 0 ? (
          <div className="py-10 text-center text-xs text-muted-foreground">No prescriptions queued yet.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-semibold">Rx Number</th>
                  <th className="px-4 py-3 font-semibold">Patient</th>
                  <th className="px-4 py-3 font-semibold">Medications</th>
                  <th className="px-4 py-3 font-semibold">Prescriber</th>
                  <th className="px-4 py-3 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {prescriptions.map((rx) => (
                  <tr key={rx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50">
                    <td className="px-4 py-3 font-semibold text-primary">{rx.prescriptionNumber}</td>
                    <td className="px-4 py-3">{rx.patientName}</td>
                    <td className="px-4 py-3 max-w-[220px] truncate">{rx.medicationSummary}</td>
                    <td className="px-4 py-3 text-muted-foreground">{rx.prescribedBy}</td>
                    <td className="px-4 py-3 text-right">
                      <Badge variant="outline" className="text-[10px]">{rx.status}</Badge>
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
