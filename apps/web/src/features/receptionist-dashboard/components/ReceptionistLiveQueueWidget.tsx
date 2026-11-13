/**
 * @file ReceptionistLiveQueueWidget.tsx
 * @description Live Queue widget matching receptionist-dashboard.html lines 639-679.
 *
 * @module features/receptionist-dashboard/components/ReceptionistLiveQueueWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface QueueItem {
  id: string;
  token: string;
  patientName: string;
  status: "In Progress" | "Waiting" | "Scheduled";
  badgeClass: string;
}

const mockTokens: QueueItem[] = [
  {
    id: "1",
    token: "Token #A042",
    patientName: "Emily Clark",
    status: "In Progress",
    badgeClass: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
  },
  {
    id: "2",
    token: "Token #A043",
    patientName: "John Carter",
    status: "Waiting",
    badgeClass: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
  {
    id: "3",
    token: "Token #A044",
    patientName: "Jimmy John",
    status: "Waiting",
    badgeClass: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
  },
  {
    id: "4",
    token: "Token #A045",
    patientName: "Sophia White",
    status: "Scheduled",
    badgeClass: "bg-blue-500/10 text-blue-600 border border-blue-500/20",
  },
];

export const ReceptionistLiveQueueWidget: React.FC = () => {
  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full flex flex-col justify-between">
      <div>
        <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
          <CardTitle className="text-sm font-semibold text-foreground">
            Live Queue
          </CardTitle>
          <span className="inline-flex items-center gap-1 px-2 py-0.5 text-[11px] font-medium rounded-full bg-emerald-500/10 text-emerald-600 border border-emerald-500/30">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-600 animate-pulse" />
            Live
          </span>
        </CardHeader>
        <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800">
          {mockTokens.map((item) => (
            <div
              key={item.id}
              className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0"
            >
              <div>
                <h6 className="text-xs font-semibold text-foreground mb-0.5">
                  {item.token}
                </h6>
                <p className="text-[11px] text-muted-foreground m-0">
                  {item.patientName}
                </p>
              </div>
              <span
                className={cn(
                  "text-[10px] font-semibold px-2 py-0.5 rounded-xs",
                  item.badgeClass
                )}
              >
                {item.status}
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
          <Link to="/receptionist-queue-live">View Full Queue</Link>
        </Button>
      </div>
    </Card>
  );
};
