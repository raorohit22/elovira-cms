/**
 * @file NurseStatCards.tsx
 * @description Live clinical nursing KPIs driven by /clinic/dashboard/nurse telemetry.
 * @module features/nurse-dashboard/components/NurseStatCards
 */

import React from "react";
import { Card, CardContent } from "@elovira/ui";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import { cn } from "@/lib/utils";
import { useNurseTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const NurseStatCards: React.FC = () => {
  const { data: telemetry, isLoading } = useNurseTelemetry();
  const kpis = telemetry?.kpis;
  const fmt = (v: number | undefined) => (isLoading && v === undefined ? "—" : (v ?? 0).toLocaleString());

  const cards: ReadonlyArray<{
    title: string;
    value: string;
    badge: string;
    badgeColor: string;
    subtext: string;
    iconKey: EloviraIconKey;
    iconBg: string;
  }> = [
    {
      title: "Patients Under Care",
      value: fmt(kpis?.activePatients),
      badge: "Queue",
      badgeColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
      subtext: "Active Triage & Consultation",
      iconKey: "patients",
      iconBg: "bg-primary/10 border border-primary/20",
    },
    {
      title: "Critical Alerts",
      value: fmt(kpis?.criticalAlerts),
      badge: "Live",
      badgeColor: "bg-rose-500/10 text-rose-600 border border-rose-500/20",
      subtext: "Abnormal Vitals Thresholds",
      iconKey: "critical_alerts",
      iconBg: "bg-rose-500/10 border border-rose-500/20",
    },
    {
      title: "Active Prescriptions",
      value: fmt(kpis?.pendingPrescriptions),
      badge: "Issued",
      badgeColor: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
      subtext: "Medication Orders",
      iconKey: "prescriptions",
      iconBg: "bg-amber-500/10 border border-amber-500/20",
    },
    {
      title: "Vitals Recorded Today",
      value: fmt(kpis?.vitalsRecordedToday),
      badge: "Today",
      badgeColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
      subtext: "Clinical Observations",
      iconKey: "vitals",
      iconBg: "bg-emerald-500/10 border border-emerald-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => (
        <Card
          key={card.title}
          data-icon-trigger="true"
          className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs"
        >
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
                <AnimatedIcon name={card.iconKey} size={24} />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
