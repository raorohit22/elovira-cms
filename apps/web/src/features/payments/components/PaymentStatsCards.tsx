/**
 * Clinical Payments KPI Metrics Summary Component
 *
 * Renders a 4-card metric dashboard:
 * - Total Payments received volume with percentage growth trend.
 * - Outstanding ledger balance requiring patient reconciliation.
 * - Successful cleared transactions.
 * - Failed or disputed transactions requiring investigation.
 *
 * @module features/payments/components/PaymentStatsCards
 */

import React from "react";
import { MetricProgressCard } from "@/components/common/MetricProgressCard";

export interface PaymentStatsData {
  total?: string;
  outstanding?: string;
  successful?: string;
  failed?: string;
}

export interface PaymentStatsCardsProps {
  stats?: PaymentStatsData;
}

/**
 * PaymentStatsCards Component
 *
 * Displays metric progress cards for the Payments view matching Preclinic standards.
 */
export const PaymentStatsCards: React.FC<PaymentStatsCardsProps> = ({ stats }) => {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
      <MetricProgressCard
        title="Total Payments"
        value={stats?.total ?? "$3,237.94"}
        progress={80}
        progressColor="#e91e63"
        trendText="+32.40%"
        trendType="positive"
      />
      <MetricProgressCard
        title="Outstanding"
        value={stats?.outstanding ?? "$1,237.94"}
        progress={40}
        progressColor="#8e24aa"
        trendText="-4.40%"
        trendType="negative"
      />
      <MetricProgressCard
        title="Successful"
        value={stats?.successful ?? "$1,500.00"}
        progress={60}
        progressColor="#ffb300"
        trendText="12%"
        trendType="positive"
      />
      <MetricProgressCard
        title="Failed"
        value={stats?.failed ?? "$500.00"}
        progress={25}
        progressColor="#e53935"
        trendText="-15.40%"
        trendType="negative"
      />
    </div>
  );
};
