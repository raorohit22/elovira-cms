/**
 * @file NurseCriticalAlertsView.tsx
 * @description Real-time Critical Alerts & Emergency Escalations matching critical-alerts.html.
 *
 * @module features/nurse-portal/critical-alerts/components/NurseCriticalAlertsView
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  Eye,
  CheckCircle2,
  Clock,
  FileText,
  PhoneCall,
  Check,
} from "lucide-react";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import avatar06 from "@/assets/img/profiles/avatar-06.jpg";
import avatar08 from "@/assets/img/profiles/avatar-08.jpg";
import avatar12 from "@/assets/img/profiles/avatar-12.jpg";

interface CriticalAlertItem {
  id: string;
  patientName: string;
  avatar: string;
  ward: string;
  bed: string;
  issue: string;
  value: string;
  normalRange: string;
  elapsedTime: string;
  status: "Active" | "Acknowledged" | "Resolved";
  severity: "high" | "medium";
}

const initialAlerts: CriticalAlertItem[] = [
  {
    id: "1",
    patientName: "Alberto Ripley",
    avatar: avatar06,
    ward: "ICU",
    bed: "Bed 12A",
    issue: "Tachycardia & Low Oxygen Saturation",
    value: "HR 118 bpm / SpO2 89%",
    normalRange: "Normal: 60-100 bpm, SpO2 > 95%",
    elapsedTime: "2 min ago",
    status: "Active",
    severity: "high",
  },
  {
    id: "2",
    patientName: "Carol Lam",
    avatar: avatar08,
    ward: "Ward A",
    bed: "Bed 02C",
    issue: "Hypertensive Crisis Reading",
    value: "BP 165/105 mmHg",
    normalRange: "Normal: 120/80 mmHg",
    elapsedTime: "8 min ago",
    status: "Active",
    severity: "high",
  },
  {
    id: "3",
    patientName: "Susan Babin",
    avatar: avatar12,
    ward: "Ward B",
    bed: "Bed 05B",
    issue: "Elevated Heart Rate Detected",
    value: "HR 102 bpm",
    normalRange: "Normal: 60-100 bpm",
    elapsedTime: "15 min ago",
    status: "Acknowledged",
    severity: "medium",
  },
];

export const NurseCriticalAlertsView: React.FC = () => {
  const [alerts, setAlerts] = useState<CriticalAlertItem[]>(initialAlerts);

  const handleAcknowledge = (id: string) => {
    setAlerts((prev) =>
      prev.map((a) => (a.id === id ? { ...a, status: "Acknowledged" } : a))
    );
    toast.success("Alert acknowledged. Doctor on duty has been notified.");
  };

  const handleResolve = (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    toast.success("Alert marked as resolved.");
  };

  const handleEscalate = (patientName: string) => {
    toast.info(`Escalating urgent alert for ${patientName} to attending physician...`);
  };

  return (
    <div className="space-y-5">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <h1 className="text-lg font-bold text-foreground">Critical Alerts</h1>
          <span className="px-2 py-0.5 text-xs font-semibold rounded-xs bg-rose-500/10 text-rose-600 border border-rose-500/20">
            {alerts.filter((a) => a.status === "Active").length} Active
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

      {/* KPI Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Active Alerts</p>
              <h2 className="text-xl font-bold text-foreground">
                {alerts.filter((a) => a.status === "Active").length}
              </h2>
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
              <h2 className="text-xl font-bold text-foreground">
                {alerts.filter((a) => a.status === "Acknowledged").length}
              </h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-amber-500/30 text-amber-600 flex items-center justify-center">
              <Eye className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Resolved Today</p>
              <h2 className="text-xl font-bold text-foreground">8</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-emerald-500/30 text-emerald-600 flex items-center justify-center">
              <CheckCircle2 className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs text-muted-foreground mb-1">Response Time</p>
              <h2 className="text-xl font-bold text-foreground">3 min</h2>
            </div>
            <div className="h-9 w-9 rounded-xs border border-blue-500/30 text-blue-600 flex items-center justify-center">
              <Clock className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Alert Feed Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {alerts.map((alert) => (
          <Card
            key={alert.id}
            className={cn(
              "shadow-xs rounded-xs border transition-all",
              alert.status === "Active"
                ? "border-rose-500/40 bg-rose-50/20 dark:bg-rose-950/10"
                : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900"
            )}
          >
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-slate-800 flex flex-row items-center justify-between">
              <div className="flex items-center gap-2.5">
                <img
                  src={alert.avatar}
                  alt={alert.patientName}
                  className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                />
                <div>
                  <CardTitle className="text-xs font-bold text-foreground">
                    {alert.patientName}
                  </CardTitle>
                  <span className="text-[11px] text-muted-foreground">
                    {alert.ward} &middot; {alert.bed}
                  </span>
                </div>
              </div>
              <span
                className={cn(
                  "px-2 py-0.5 rounded-xs text-[10px] font-semibold",
                  alert.status === "Active"
                    ? "bg-rose-500/10 text-rose-600 border border-rose-500/20"
                    : "bg-amber-500/10 text-amber-600 border border-amber-500/20"
                )}
              >
                {alert.status}
              </span>
            </CardHeader>
            <CardContent className="pt-3 space-y-3">
              <div>
                <h4 className="text-xs font-semibold text-rose-600 dark:text-rose-400 mb-1">
                  {alert.issue}
                </h4>
                <div className="flex items-baseline justify-between">
                  <span className="text-base font-bold text-foreground">
                    {alert.value}
                  </span>
                  <span className="text-[11px] text-muted-foreground">
                    {alert.elapsedTime}
                  </span>
                </div>
                <p className="text-[11px] text-muted-foreground mt-0.5">
                  {alert.normalRange}
                </p>
              </div>

              <div className="flex items-center gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
                {alert.status === "Active" && (
                  <Button
                    onClick={() => handleAcknowledge(alert.id)}
                    size="sm"
                    className="h-7 text-xs font-medium rounded-xs bg-amber-500 hover:bg-amber-600 text-white flex-1"
                  >
                    <Eye className="h-3.5 w-3.5 mr-1" />
                    Acknowledge
                  </Button>
                )}
                <Button
                  onClick={() => handleEscalate(alert.patientName)}
                  variant="outline"
                  size="sm"
                  className="h-7 text-xs font-medium rounded-xs border-slate-200 dark:border-slate-800 text-foreground flex-1"
                >
                  <PhoneCall className="h-3.5 w-3.5 mr-1 text-primary" />
                  Call Doctor
                </Button>
                <Button
                  onClick={() => handleResolve(alert.id)}
                  size="sm"
                  className="h-7 text-xs font-medium rounded-xs bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <Check className="h-3.5 w-3.5 mr-1" />
                  Resolve
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
};
