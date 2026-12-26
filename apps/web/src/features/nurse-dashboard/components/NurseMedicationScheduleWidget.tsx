/**
 * @file NurseMedicationScheduleWidget.tsx
 * @description Active patient prescriptions checklist powered by /clinic/dashboard/nurse.
 * @module features/nurse-dashboard/components/NurseMedicationScheduleWidget
 */

import React from "react";
import { Loader2 } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  Badge,
} from "@elovira/ui";
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";
import { formatStatusText } from "@/lib/display-labels";

export const NurseMedicationScheduleWidget: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const meds = telemetry?.medicationSchedule ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Medication Orders</CardTitle>
      </CardHeader>
      <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading medication schedule...
          </div>
        ) : meds.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No active medication orders.</div>
        ) : (
          meds.map((item) => (
            <div key={item.id} data-icon-trigger="true" className="py-2.5 flex items-start justify-between gap-2 first:pt-0 last:pb-0 text-xs">
              <div className="flex items-start gap-2 min-w-0">
                <AnimatedIcon name="prescriptions" size={18} />
                <div className="min-w-0">
                  <p className="font-semibold truncate">{item.patientName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{item.medicationSummary}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] shrink-0">{formatStatusText(item.status)}</Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
