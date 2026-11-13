/**
 * Clinical Invoices KPI Summary Metrics Component
 *
 * Renders a 4-card metric grid:
 * - Total Invoices billed volume with percentage trend.
 * - Outstanding receivable balance with progress bar.
 * - Draft unissued invoices awaiting physician sign-off.
 * - Total Overdue balances requiring collection follow-up.
 *
 * @module features/invoices/components/InvoiceStatsCards
 */

import React from "react";
import { MetricProgressCard } from "@/components/common/MetricProgressCard";

export interface InvoiceStatsData {
  total?: string;
  outstanding?: string;
  draft?: string;
  overdue?: string;
}

export interface InvoiceStatsCardsProps {
  stats?: InvoiceStatsData;
}

/**
 * InvoiceStatsCards Component
 *
 * Displays top metric progress cards for invoices matching Preclinic theme standards.
 */
export const InvoiceStatsCards: React.FC<InvoiceStatsCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <MetricProgressCard
        title="Total Invoice"
        value={stats?.total ?? "$3,237.94"}
        progress={80}
        progressColor="#e91e63"
        trendText="+32.40%"
        trendType="positive"
      />
      <MetricProgressCard
        title="Outstanding"
        value={stats?.outstanding ?? "$3,237.94"}
        progress={40}
        progressColor="#8e24aa"
        trendText="-4.40%"
        trendType="negative"
      />
      <MetricProgressCard
        title="Draft"
        value={stats?.draft ?? "$3,237.94"}
        progress={60}
        progressColor="#ffb300"
        trendText="12%"
        trendType="positive"
      />
      <MetricProgressCard
        title="Total Overdue"
        value={stats?.overdue ?? "$3,237.94"}
        progress={25}
        progressColor="#e53935"
        trendText="-15.40%"
        trendType="negative"
      />
    </div>
  );
};
