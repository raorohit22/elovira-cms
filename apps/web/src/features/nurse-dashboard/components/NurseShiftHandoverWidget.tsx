/**
 * @file NurseShiftHandoverWidget.tsx
 * @description Clinical nursing shift observations backed by /clinic/dashboard/nurse.
 * @module features/nurse-dashboard/components/NurseShiftHandoverWidget
 */

import React from "react";
import { Loader2 } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
} from "@elovira/ui";
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const NurseShiftHandoverWidget: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const notes = telemetry?.shiftHandover ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Recent Triage & Observation Notes</CardTitle>
      </CardHeader>
      <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading shift notes...
          </div>
        ) : notes.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No observation notes logged yet.</div>
        ) : (
          notes.map((n) => (
            <div key={n.id} data-icon-trigger="true" className="py-2.5 flex items-start gap-2.5 first:pt-0 last:pb-0 text-xs">
              <AnimatedIcon name="clinical_notes" size={18} />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold">{n.patientName}</span>
                  <span className="text-[11px] text-muted-foreground">{new Date(n.recordedAt).toLocaleString()}</span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">{n.notes}</p>
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
