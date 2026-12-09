/**
 * @file NurseStatCards.tsx
 * @description Live clinical nursing KPIs driven by /clinic/dashboard/nurse telemetry.
 * @module features/nurse-dashboard/components/NurseStatCards
 */

import React from "react";
import { Users, AlertTriangle, Pill, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const NurseStatCards: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const kpis = telemetry?.kpis;
  const fmt = (v: number | undefined) => (isLoading && v === undefined ? "—" : (v ?? 0).toLocaleString());

  const cards = [
    {
      title: "Patients Under Care",
      value: fmt(kpis?.activePatients),
      badge: "Queue",
      badgeColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
      subtext: "Active Triage & Consultation",
      icon: Users,
      iconBg: "bg-primary text-white",
    },
    {
      title: "Critical Alerts",
      value: fmt(kpis?.criticalAlerts),
      badge: "Live",
      badgeColor: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
      subtext: "Abnormal Vitals Thresholds",
      icon: AlertTriangle,
      iconBg: "bg-rose-500 text-white",
    },
    {
      title: "Active Prescriptions",
      value: fmt(kpis?.pendingPrescriptions),
      badge: "Issued",
      badgeColor: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
      subtext: "Medication Orders",
      icon: Pill,
      iconBg: "bg-amber-500 text-white",
    },
    {
      title: "Vitals Recorded Today",
      value: fmt(kpis?.vitalsRecordedToday),
      badge: "Today",
      badgeColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
      subtext: "Clinical Observations",
      icon: Activity,
      iconBg: "bg-emerald-600 text-white",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <Card key={card.title} className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">{card.title}</p>
                  <div className="flex items-center gap-1.5 mb-2">
                    <h2 className="text-xl font-bold tracking-tight text-foreground">{card.value}</h2>
                    <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-xs", card.badgeColor)}>{card.badge}</span>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">{card.subtext}</p>
                </div>
                <div className={cn("h-10 w-10 rounded-full flex items-center justify-center shrink-0 shadow-xs", card.iconBg)}>
                  <IconComponent className="h-5 w-5" />
                </div>
              </div>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
