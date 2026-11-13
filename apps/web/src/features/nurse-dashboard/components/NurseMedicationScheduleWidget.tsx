/**
 * @file NurseMedicationScheduleWidget.tsx
 * @description Medication schedule widget matching nurse-dashboard.html lines 595-634.
 *
 * @module features/nurse-dashboard/components/NurseMedicationScheduleWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface MedicationItem {
  id: string;
  patientName: string;
  medication: string;
  bed: string;
  time: string;
  badgeClass: string;
}

const mockSchedule: MedicationItem[] = [
  {
    id: "1",
    patientName: "Emily Clark",
    medication: "Insulin",
    bed: "Bed 04A",
    time: "10:30 AM",
    badgeClass: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
  },
  {
    id: "2",
    patientName: "John Carter",
    medication: "Antibiotics",
    bed: "Bed 07B",
    time: "11:15 AM",
    badgeClass: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
  {
    id: "3",
    patientName: "Sophia White",
    medication: "Pain Relief",
    bed: "Bed 03C",
    time: "12:00 PM",
    badgeClass: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  },
  {
    id: "4",
    patientName: "Maria Ryan",
    medication: "Pain Relief",
    bed: "Bed 02C",
    time: "12:00 PM",
    badgeClass: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  },
];

export const NurseMedicationScheduleWidget: React.FC = () => {
  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full flex flex-col justify-between">
      <div>
        <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Medication Schedule
          </CardTitle>
        </CardHeader>
        <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {mockSchedule.map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0"
            >
              <div>
                <h6 className="text-xs font-semibold text-foreground mb-0.5">
                  {item.patientName}
                </h6>
                <p className="text-[11px] text-muted-foreground m-0">
                  {item.medication} - {item.bed}
                </p>
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-xs flex-shrink-0",
                  item.badgeClass
                )}
              >
                {item.time}
              </span>
            </div>
          ))}
        </CardContent>
      </div>
      <div className="p-4 pt-0">
        <Button
          asChild
          variant="outline"
          className="w-full h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground hover:bg-slate-50 dark:hover:bg-slate-900"
        >
          <Link to="/nurse-clinical-notes">View Full Schedule</Link>
        </Button>
      </div>
    </Card>
  );
};
