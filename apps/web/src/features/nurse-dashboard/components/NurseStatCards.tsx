/**
 * @file NurseStatCards.tsx
 * @description 4 KPI Stat summary cards matching nurse-dashboard.html lines 386-466.
 *
 * @module features/nurse-dashboard/components/NurseStatCards
 */

import React from "react";
import { Users, AlertTriangle, Pill, Activity } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const NurseStatCards: React.FC = () => {
  const cards = [
    {
      title: "Patients Under Care",
      value: "42",
      badge: "+8%",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
      subtext: "Currently Assigned",
      icon: Users,
      iconBg: "bg-primary text-white",
    },
    {
      title: "Critical Alerts",
      value: "3",
      badge: "Live",
      badgeColor: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20",
      subtext: "Need Immediate Action",
      icon: AlertTriangle,
      iconBg: "bg-rose-500 text-white",
    },
    {
      title: "Medications Due",
      value: "15",
      badge: "Next 2h",
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
      subtext: "Scheduled Doses",
      icon: Pill,
      iconBg: "bg-amber-500 text-white",
    },
    {
      title: "Vitals Recorded Today",
      value: "96",
      badge: "+21%",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
      subtext: "Across All Wards",
      icon: Activity,
      iconBg: "bg-emerald-600 text-white",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      {cards.map((card) => {
        const IconComponent = card.icon;
        return (
          <Card
            key={card.title}
            className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs"
          >
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {card.title}
                  </p>
                  <div className="flex items-center gap-1.5 mb-2">
                    <h2 className="text-xl font-bold tracking-tight text-foreground">
                      {card.value}
                    </h2>
                    <span
                      className={cn(
                        "text-[10px] font-semibold px-1.5 py-0.5 rounded-xs flex-shrink-0",
                        card.badgeColor
                      )}
                    >
                      {card.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {card.subtext}
                  </p>
                </div>
                <div
                  className={cn(
                    "h-10 w-10 rounded-full flex items-center justify-center flex-shrink-0 shadow-xs",
                    card.iconBg
                  )}
                >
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
