/**
 * @file ReceptionistStatCards.tsx
 * @description 4 KPI Stat summary cards matching receptionist-dashboard.html lines 397-480.
 *
 * @module features/receptionist-dashboard/components/ReceptionistStatCards
 */

import React from "react";
import { CalendarHeart, UserCheck, ListOrdered, ClockAlert } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";

export const ReceptionistStatCards: React.FC = () => {
  const cards = [
    {
      title: "Today's Appointments",
      value: "86",
      badge: "+18%",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
      subtext: "scheduled for today",
      icon: CalendarHeart,
      iconBg: "bg-primary text-white shadow-primary/30",
    },
    {
      title: "Patients Checked In",
      value: "54",
      badge: "+12%",
      badgeColor: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20",
      subtext: "so far today",
      icon: UserCheck,
      iconBg: "bg-emerald-600 text-white shadow-emerald-600/30",
    },
    {
      title: "Waiting in Queue",
      value: "17",
      badge: "Live",
      badgeColor: "bg-amber-500/10 text-amber-600 dark:text-amber-400 border border-amber-500/20",
      subtext: "currently in queue",
      icon: ListOrdered,
      iconBg: "bg-amber-500 text-white shadow-amber-500/30",
    },
    {
      title: "Pending Requests",
      value: "9",
      badge: "-5%",
      badgeColor: "bg-rose-500/10 text-rose-600 dark:text-rose-400 border border-rose-500/20",
      subtext: "appointment requests",
      icon: ClockAlert,
      iconBg: "bg-rose-600 text-white shadow-rose-600/30",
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
              <div className="flex items-center justify-between mb-2">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {card.title}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-foreground">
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
                </div>
                <div
                  className={cn(
                    "h-11 w-11 rounded-full flex items-center justify-center flex-shrink-0 shadow-md",
                    card.iconBg
                  )}
                >
                  <IconComponent className="h-5 w-5" />
                </div>
              </div>
              <p className="text-[11px] text-muted-foreground truncate m-0">
                {card.subtext}
              </p>
            </CardContent>
          </Card>
        );
      })}
    </div>
  );
};
