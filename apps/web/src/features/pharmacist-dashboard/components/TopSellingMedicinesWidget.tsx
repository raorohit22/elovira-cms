/**
 * @file TopSellingMedicinesWidget.tsx
 * @description Most frequently prescribed medications backed by /clinic/dashboard/pharmacist.
 * @module features/pharmacist-dashboard/components/TopSellingMedicinesWidget
 */

import React from "react";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const TopSellingMedicinesWidget: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const rows = telemetry?.topDispensed ?? [];
  const maxUnits = Math.max(1, ...rows.map((r) => r.unitsDispensed));

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Most Prescribed Medications</CardTitle>
      </CardHeader>
      <CardContent className="p-4 space-y-3 text-xs">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading medications...
          </div>
        ) : rows.length === 0 ? (
          <div className="py-8 text-center text-muted-foreground">No dispensing records yet.</div>
        ) : (
          rows.map((item) => (
            <div key={item.id} className="space-y-1">
              <div className="flex justify-between">
                <span className="font-medium truncate">{item.name}</span>
                <span className="font-mono font-semibold">{item.unitsDispensed} units</span>
              </div>
              <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div className="h-full bg-primary rounded-full" style={{ width: `${Math.round((item.unitsDispensed / maxUnits) * 100)}%` }} />
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
