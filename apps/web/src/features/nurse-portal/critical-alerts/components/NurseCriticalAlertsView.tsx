/**
 * @file NurseCriticalAlertsView.tsx
 * @description Real-time Critical Alerts & Emergency Escalations wired to PostgreSQL.
 *
 * @module features/nurse-portal/critical-alerts/components/NurseCriticalAlertsView
 */

import React from "react";
import { Link } from "react-router";
import { AlertTriangle, Eye, CheckCircle2, Clock, FileText } from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent, Button, toast } from "@elovira/ui";
import { cn } from "@/lib/utils";
import { useAuthStore } from "@/store/auth";
import { useAcknowledgeCriticalAlert, useCriticalAlerts } from "@/lib/hooks/use-workspace";
import { formatCategoryLabel, formatStatusText } from "@/lib/display-labels";

export const NurseCriticalAlertsView: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const { data: alerts = [], isLoading } = useCriticalAlerts();
  const ackMutation = useAcknowledgeCriticalAlert();

  const activeAlerts = alerts.filter((a) => !a.isAcknowledged);
  const acknowledgedAlerts = alerts.filter((a) => a.isAcknowledged);

  const handleAcknowledge = async (id: string) => {
    try {
      await ackMutation.mutateAsync({
        id,
        actorName: user?.fullName || "Nursing Staff",
      });
      toast.success("Alert acknowledged and recorded");
    } catch {
      toast.error("Failed to acknowledge alert");
    }
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-foreground">Critical Alerts</h1>
          <span className="px-2 py-0.5 text-xs font-semibold rounded-xs bg-rose-500/10 text-rose-600 border border-rose-500/20">
            {activeAlerts.length} Active
          </span>
        </div>
        <Button
          asChild
          variant="outline"
          size="sm"
          className="h-8 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground"
        >
          <Link to="/nurse-clinical-notes">
            <FileText className="h-3.5 w-3.5 mr-1" />
            Clinical Notes
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Active Alerts</p>
              <h2 className="text-xl font-bold text-foreground">{activeAlerts.length}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-rose-500/30 text-rose-600 flex items-center justify-center">
              <AlertTriangle className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Acknowledged</p>
              <h2 className="text-xl font-bold text-foreground">{acknowledgedAlerts.length}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-emerald-500/30 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Total Feed</p>
              <h2 className="text-xl font-bold text-foreground">{alerts.length}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-amber-500/30 text-amber-600 flex items-center justify-center">
              <Eye className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Latest Alert</p>
              <h2 className="text-base font-bold text-foreground">{alerts[0]?.time || "--"}</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-blue-500/30 text-blue-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {alerts.length === 0 ? (
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs p-8 text-center text-xs text-muted-foreground">
          {isLoading ? "Loading critical telemetry alerts..." : "No critical alerts currently logged."}
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {alerts.map((alert) => (
            <Card
              key={alert.id}
              className={cn(
                "shadow-xs rounded-xs border transition-all",
                !alert.isAcknowledged
                  ? "border-rose-500/40 bg-rose-50/20 dark:bg-rose-950/10"
                  : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900",
              )}
            >
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
                <div>
                  <CardTitle className="text-xs font-bold text-foreground">
                    {alert.patientName} {alert.mrn ? `(${alert.mrn})` : ""}
                  </CardTitle>
                  <span className="text-[11px] text-muted-foreground">
                    {formatCategoryLabel(alert.category)} &middot; {alert.bed}
                  </span>
                </div>
                <span
                  className={cn(
                    "px-2 py-0.5 rounded-xs text-[10px] font-semibold",
                    !alert.isAcknowledged
                      ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                      : "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
                  )}
                >
                  {alert.isAcknowledged ? "Acknowledged" : formatStatusText(alert.severity)}
                </span>
              </CardHeader>
              <CardContent className="pt-3 space-y-3">
                <div>
                  <h4 className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                    {alert.title}
                  </h4>
                  <p className="text-xs text-foreground mb-1">{alert.message}</p>
                  <span className="text-[11px] text-muted-foreground">
                    {alert.time}
                    {alert.acknowledgedBy ? ` · Ack by ${alert.acknowledgedBy}` : ""}
                  </span>
                </div>

                {!alert.isAcknowledged && (
                  <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                    <Button
                      onClick={() => handleAcknowledge(alert.id)}
                      disabled={ackMutation.isPending}
                      size="sm"
                      className="h-7 text-xs font-medium rounded-xs bg-amber-500 hover:bg-amber-600 text-white"
                    >
                      <Eye className="h-3.5 w-3.5 mr-1" />
                      Acknowledge Alert
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
