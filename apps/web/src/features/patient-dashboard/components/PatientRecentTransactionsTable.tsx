/**
 * @file PatientRecentTransactionsTable.tsx
 * @description Patient Dashboard recent billing/consultation transactions table connected to PostgreSQL cln_invoices.
 *
 * @module features/patient-dashboard/components/PatientRecentTransactionsTable
 */

import React, { useState } from "react";
import { Link } from "@tanstack/react-router";
import { ChevronDown, Receipt } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { usePatientDashboardData } from "../context/PatientDashboardContext";

export const PatientRecentTransactionsTable: React.FC = () => {
  const [period, setPeriod] = useState<string>("Weekly");
  const { data } = usePatientDashboardData();
  const transactions = data?.recentTransactions ?? [];

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-0">
          Recent Transactions
        </h5>
        <div className="flex items-center gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-7 px-2.5 text-xs font-semibold rounded-xs shadow-xs border-slate-200 dark:border-slate-800"
              >
                {period}
                <ChevronDown className="w-3 h-3 ml-1" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-28 rounded-xs">
              <DropdownMenuItem onClick={() => setPeriod("Weekly")} className="text-xs cursor-pointer">
                Weekly
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPeriod("Monthly")} className="text-xs cursor-pointer">
                Monthly
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setPeriod("Yearly")} className="text-xs cursor-pointer">
                Yearly
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <Link
            to="/patient-invoices"
            className="text-xs font-semibold text-primary hover:underline ml-2"
          >
            View All
          </Link>
        </div>
      </div>

      <div className="p-4 flex-1 overflow-x-auto">
        <table className="w-full text-xs text-left">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 font-semibold">
              <th className="pb-2">Invoice #</th>
              <th className="pb-2">Date</th>
              <th className="pb-2">Amount</th>
              <th className="pb-2 text-right">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
            {transactions.map((tx) => (
              <tr key={tx.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                <td className="py-2.5 font-medium text-slate-900 dark:text-slate-100">
                  <div className="flex items-center gap-2">
                    <Receipt className="w-3.5 h-3.5 text-primary" />
                    <span>{tx.invoiceNumber}</span>
                  </div>
                </td>
                <td className="py-2.5 text-slate-500">{tx.date}</td>
                <td className="py-2.5 font-semibold text-slate-900 dark:text-slate-100">
                  ${tx.amount.toFixed(2)}
                </td>
                <td className="py-2.5 text-right">
                  <span
                    className={`inline-block px-2 py-0.5 rounded-sm text-[11px] font-semibold border ${
                      tx.status === "PAID"
                        ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                        : "bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border-amber-200 dark:border-amber-800"
                    }`}
                  >
                    {tx.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
