/**
 * @file InsuranceClaimsStatsCards.tsx
 * @description Metric overview cards for Insurance Claims matching preclinic design system.
 *
 * Implements:
 * - 4 status breakdown cards: Submitted, Under Review, Approved, Rejected
 * - Responsive 4-column layout with rounded-xs and shadow-xs design tokens
 * - Distinct color themes and semantic Lucide icons
 *
 * @module features/finance/insurance-claims/components/InsuranceClaimsStatsCards
 */

import React from "react";
import { AnimatedIcon, type EloviraIconKey } from "@elovira/ui/icons";
import type { InsuranceClaimsOverviewStats } from "../types/claim";

export interface InsuranceClaimsStatsCardsProps {
  stats: InsuranceClaimsOverviewStats;
}

export const InsuranceClaimsStatsCards: React.FC<InsuranceClaimsStatsCardsProps> = ({
  stats,
}) => {
  const cards: ReadonlyArray<{
    title: string;
    value: number;
    iconKey: EloviraIconKey;
    borderColor: string;
    bgColor: string;
  }> = [
    {
      title: "Submitted",
      value: stats.submitted,
      iconKey: "inbox_requests",
      borderColor: "border-sky-300 dark:border-sky-800",
      bgColor: "bg-sky-50 dark:bg-sky-950/40",
    },
    {
      title: "Under Review",
      value: stats.underReview,
      iconKey: "expiry_alerts",
      borderColor: "border-amber-300 dark:border-amber-800",
      bgColor: "bg-amber-50 dark:bg-amber-950/40",
    },
    {
      title: "Approved",
      value: stats.approved,
      iconKey: "insurance_claims",
      borderColor: "border-emerald-300 dark:border-emerald-800",
      bgColor: "bg-emerald-50 dark:bg-emerald-950/40",
    },
    {
      title: "Rejected",
      value: stats.rejected,
      iconKey: "critical_alerts",
      borderColor: "border-rose-300 dark:border-rose-800",
      bgColor: "bg-rose-50 dark:bg-rose-950/40",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.title}
          data-icon-trigger="true"
          className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex items-center justify-between"
        >
          <div>
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400 mb-1">
              {card.title}
            </p>
            <h2 className="text-2xl font-bold text-slate-900 dark:text-white">
              {card.value}
            </h2>
          </div>
          <div
            className={`w-10 h-10 rounded-xs border ${card.borderColor} ${card.bgColor} flex items-center justify-center shrink-0`}
          >
            <AnimatedIcon name={card.iconKey} size={22} />
          </div>
        </div>
      ))}
    </div>
  );
};
