/**
 * @file ReceptionistStatCards.tsx
 * @description Live front-desk KPI cards driven by /clinic/dashboard/receptionist telemetry.
 * @module features/receptionist-dashboard/components/ReceptionistStatCards
 */

import React from "react";
import { Card, CardContent } from "@elovira/ui";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import { cn } from "@/lib/utils";
import { useReceptionistTelemetry } from "@/lib/hooks/use-dashboard-stats";

export const ReceptionistStatCards: React.FC = () => {
  const { data: telemetry, isLoading } = useReceptionistTelemetry();
  const kpis = telemetry?.kpis;

  const formatVal = (val: number | undefined, prefix = "") =>
    isLoading && val === undefined ? "—" : `${prefix}${(val ?? 0).toLocaleString()}`;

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
      title: "Today's Appointments",
      value: formatVal(kpis?.todayAppointments),
      badge: "Today",
      badgeColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
      subtext: "scheduled visits",
      iconKey: "appointments",
      iconBg: "bg-primary/10 border border-primary/20",
    },
    {
      title: "Patients Checked In",
      value: formatVal(kpis?.checkedInCount),
      badge: "Active",
      badgeColor: "bg-emerald-500/10 text-emerald-600 border border-emerald-500/20",
      subtext: "checked in or completed",
      iconKey: "attendance",
      iconBg: "bg-emerald-500/10 border border-emerald-500/20",
    },
    {
      title: "Waiting in Queue",
      value: formatVal(kpis?.waitingQueueCount),
      badge: "Live",
      badgeColor: "bg-amber-500/10 text-amber-600 border border-amber-500/20",
      subtext: "currently in waiting room",
      iconKey: "queue",
      iconBg: "bg-amber-500/10 border border-amber-500/20",
    },
    {
      title: "Collected Today",
      value: formatVal(kpis?.todayCollectedRevenue, "$"),
      badge: "POS",
      badgeColor: "bg-sky-500/10 text-sky-600 border border-sky-500/20",
      subtext: "front-desk receipts",
      iconKey: "payments",
      iconBg: "bg-sky-500/10 border border-sky-500/20",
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
            <div className="flex items-center justify-between mb-2">
              <div>
                <p className="text-xs text-muted-foreground mb-1">{card.title}</p>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">{card.value}</h2>
                  <span className={cn("text-[10px] font-semibold px-1.5 py-0.5 rounded-xs", card.badgeColor)}>
                    {card.badge}
                  </span>
                </div>
              </div>
              <div className={cn("h-11 w-11 rounded-full flex items-center justify-center shrink-0", card.iconBg)}>
                <AnimatedIcon name={card.iconKey} size={24} />
              </div>
            </div>
            <p className="text-[11px] text-muted-foreground mb-0">{card.subtext}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
