/**
 * @file RecentTransactionsWidget.tsx
 * @description Live billing payment receipts widget powered by /clinic/dashboard/admin telemetry.
 * @module components/dashboard/RecentTransactionsWidget
 */

import React from "react";
import { Loader2 } from "lucide-react";
import { AnimatedIcon } from "@elovira/ui/icons";
import { Link } from "react-router";
import { useAdminDashboardTelemetry } from "@/lib/hooks/use-dashboard-stats";
import { formatPaymentMethodLabel } from "@/lib/display-labels";

export const RecentTransactionsWidget: React.FC = () => {
  const { data: telemetry, isLoading } = useAdminDashboardTelemetry();
  const transactions = telemetry?.recentTransactions ?? [];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">Recent Transactions</h5>
        <Link to="/finance-accounts/transactions" className="text-xs text-primary hover:underline font-semibold">
          View All
        </Link>
      </div>

      <div className="p-4 space-y-3.5 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {isLoading ? (
          <div className="py-8 flex items-center justify-center text-xs text-muted-foreground gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading transactions...
          </div>
        ) : transactions.length === 0 ? (
          <div className="py-8 text-center text-xs text-muted-foreground">No recorded payments yet.</div>
        ) : (
          transactions.slice(0, 6).map((tx, index) => (
            <div key={tx.id} data-icon-trigger="true" className={`flex items-center justify-between gap-3 ${index > 0 ? "pt-3" : ""}`}>
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center shrink-0">
                  <AnimatedIcon name="payments" size={18} />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-semibold truncate">{tx.title}</p>
                  <p className="text-[11px] text-muted-foreground">
                    #{tx.reference} · {formatPaymentMethodLabel(tx.method)}
                  </p>
                </div>
              </div>
              <span className={`text-xs font-bold font-mono shrink-0 ${tx.type === "income" ? "text-emerald-600" : "text-rose-600"}`}>
                {tx.type === "income" ? "+ " : "- "}${tx.amount.toFixed(2)}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
