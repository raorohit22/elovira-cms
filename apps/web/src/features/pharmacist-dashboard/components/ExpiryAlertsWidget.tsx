/**
 * @file ExpiryAlertsWidget.tsx
 * @description Batch lot expiry alerts widget driven by /clinic/dashboard/pharmacist.
 * @module features/pharmacist-dashboard/components/ExpiryAlertsWidget
 */

import React from "react";
import { Link } from "@tanstack/react-router";
import { CalendarClock, Loader2 } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { usePharmacistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const ExpiryAlertsWidget: React.FC = () => {
  const { data: telemetry, isLoading } = usePharmacistTelemetry();
  const alerts = telemetry?.expiryAlerts ?? [];

  return (
    <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs h-full">
      <CardHeader className="flex flex-row items-center justify-between pb-3 border-b border-slate-100 dark:border-slate-800">
        <CardTitle className="text-sm font-semibold">Batch Expiry Watch</CardTitle>
        <Link to="/pharmacist-expiry-alerts" className="text-xs font-semibold text-primary hover:underline">View All</Link>
      </CardHeader>
      <CardContent className="pt-3 divide-y divide-slate-100 dark:divide-slate-800">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading batch alerts...
          </div>
        ) : alerts.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No upcoming batch expirations.</div>
        ) : (
          alerts.slice(0, 6).map((item) => (
            <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 first:pt-0 last:pb-0 text-xs">
              <div className="flex items-start gap-2 min-w-0">
                <CalendarClock className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
                <div className="min-w-0">
                  <p className="font-semibold truncate">{item.medicineName}</p>
                  <p className="text-[11px] text-muted-foreground">Batch {item.batchNumber} · Exp {item.expiryDate}</p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] shrink-0">
                {item.daysRemaining}d
              </Badge>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
};
