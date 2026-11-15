/**
 * @file ReceptionistLiveQueueWidget.tsx
 * @description Live Queue widget connected to PostgreSQL queue management via useQueue().
 *
 * @module features/receptionist-dashboard/components/ReceptionistLiveQueueWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";
import { useQueue } from "@/lib/hooks/use-queue";

/**
 * Format badge class based on queue status
 */
function getBadgeClass(status: string): string {
  switch (status.toLowerCase()) {
    case "serving":
    case "in progress":
      return "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20";
    case "waiting":
      return "bg-amber-500/10 text-amber-600 border border-amber-500/20";
    default:
      return "bg-blue-500/10 text-blue-600 border border-blue-500/20";
  }
}

/**
 * Format display label based on queue status
 */
function getStatusLabel(status: string): string {
  switch (status.toLowerCase()) {
    case "serving":
      return "In Progress";
    case "waiting":
      return "Waiting";
    default:
      return "Scheduled";
  }
}

export const ReceptionistLiveQueueWidget: React.FC = () => {
  const { data: queueTokens, isLoading } = useQueue();

  // Filter to active queue items and take up to 4
  const displayTokens = (queueTokens ?? [])
    .filter((t) => t.status === "waiting" || t.status === "serving")
    .slice(0, 4);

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
          {isLoading ? (
            <div className="py-6 flex items-center justify-center text-muted-foreground gap-2">
              <Loader2 className="w-4 h-4 animate-spin" />
              <span className="text-xs">Loading queue...</span>
            </div>
          ) : displayTokens.length === 0 ? (
            <div className="py-6 text-center text-xs text-muted-foreground">
              No patients currently waiting in queue
            </div>
          ) : (
            displayTokens.map((item) => (
              <div
                key={item.id}
                className="py-2.5 flex items-center justify-between first:pt-0 last:pb-0"
              >
                <div>
                  <h6 className="text-xs font-semibold text-foreground mb-0.5">
                    {item.tokenNumber.startsWith("Token")
                      ? item.tokenNumber
                      : `Token #${item.tokenNumber}`}
                  </h6>
                  <p className="text-[11px] text-muted-foreground m-0">
                    {item.patientName || "Walk-in Patient"}
                  </p>
                </div>
                <span
                  className={cn(
                    "text-[10px] font-semibold px-2 py-0.5 rounded-xs",
                    getBadgeClass(item.status)
                  )}
                >
                  {getStatusLabel(item.status)}
                </span>
              </div>
            ))
          )}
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
