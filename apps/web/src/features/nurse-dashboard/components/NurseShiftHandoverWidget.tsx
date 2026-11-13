/**
 * @file NurseShiftHandoverWidget.tsx
 * @description Shift handover notes widget matching nurse-dashboard.html lines 654-687.
 *
 * @module features/nurse-dashboard/components/NurseShiftHandoverWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { ClipboardList, Pill, CheckCircle2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

interface HandoverItem {
  id: string;
  target: string;
  detail: string;
  author: string;
  time: string;
  icon: typeof ClipboardList;
  iconStyle: string;
}

const mockNotes: HandoverItem[] = [
  {
    id: "1",
    target: "Bed 12A",
    detail: "requires hourly BP monitoring for the next shift.",
    author: "Nancy Green",
    time: "07:45 AM",
    icon: ClipboardList,
    iconStyle: "bg-primary/10 text-primary",
  },
  {
    id: "2",
    target: "Emily Clark",
    detail: "insulin dose adjusted, recheck glucose at 2 PM.",
    author: "Nancy Green",
    time: "06:50 AM",
    icon: Pill,
    iconStyle: "bg-amber-500/10 text-amber-600",
  },
  {
    id: "3",
    target: "Bed 05B",
    detail: "stable, discharge planned for tomorrow.",
    author: "Nancy Green",
    time: "06:20 AM",
    icon: CheckCircle2,
    iconStyle: "bg-emerald-500/10 text-emerald-600",
  },
];

export const NurseShiftHandoverWidget: React.FC = () => {
  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full flex flex-col justify-between">
      <div>
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Shift Handover Notes
          </CardTitle>
          <Button
            asChild
            variant="outline"
            size="sm"
            className="h-7 px-2 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
          >
            <Link to="/nurse-clinical-notes">Add Note</Link>
          </Button>
        </CardHeader>
        <CardContent className="pt-4 space-y-4">
          {mockNotes.map((note) => {
            const IconComponent = note.icon;
            return (
              <div key={note.id} className="flex items-start gap-3">
                <div
                  className={`h-8 w-8 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5 ${note.iconStyle}`}
                >
                  <IconComponent className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs text-foreground mb-1 leading-snug">
                    <span className="font-semibold">{note.target}</span>{" "}
                    {note.detail}
                  </p>
                  <div className="flex items-center gap-2 text-[11px] text-muted-foreground">
                    <span>Handed over by {note.author}</span>
                    <span className="inline-block h-1 w-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                    <span>{note.time}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </CardContent>
      </div>
    </Card>
  );
};
