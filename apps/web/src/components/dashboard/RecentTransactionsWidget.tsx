/**
 * @file RecentTransactionsWidget.tsx
 * @description Clinical payments and billing transactions widget matching index.html.
 *
 * @module components/dashboard/RecentTransactionsWidget
 */

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import stripeIcon from "@/assets/img/icons/stripe.svg";
import paypalIcon from "@/assets/img/icons/paypal.svg";

interface TransactionEntry {
  id: string;
  title: string;
  invoiceId: string;
  gateway: "stripe" | "paypal";
  amount: string;
  type: "income" | "expense";
}

const TRANSACTIONS: TransactionEntry[] = [
  {
    id: "tx-1",
    title: "General Check-up",
    invoiceId: "#INV5889",
    gateway: "stripe",
    amount: "+ $234",
    type: "income",
  },
  {
    id: "tx-2",
    title: "Online Consultation",
    invoiceId: "#INV7874",
    gateway: "paypal",
    amount: "+ $234",
    type: "income",
  },
  {
    id: "tx-3",
    title: "Purchase Product",
    invoiceId: "#INV4458",
    gateway: "stripe",
    amount: "- $69",
    type: "expense",
  },
  {
    id: "tx-4",
    title: "Online Consultation",
    invoiceId: "#INV5456",
    gateway: "paypal",
    amount: "+ $234",
    type: "income",
  },
  {
    id: "tx-5",
    title: "Online Consultation",
    invoiceId: "#INV4557",
    gateway: "stripe",
    amount: "+ $234",
    type: "income",
  },
];

export const RecentTransactionsWidget: React.FC = () => {
  const [period, setPeriod] = useState<string>("Weekly");

  return (
    <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs flex flex-col justify-between h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
        <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100">
          Recent Transactions
        </h5>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="h-7 text-xs rounded-xs border-slate-200 dark:border-slate-700 shadow-xs flex items-center gap-1"
            >
              {period} <ChevronDown className="w-3 h-3 text-slate-400" />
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
      </div>

      {/* Body */}
      <div className="p-4 space-y-3 flex-1 divide-y divide-slate-100 dark:divide-slate-800/60">
        {TRANSACTIONS.map((tx, index) => (
          <div
            key={tx.id}
            className={`flex items-center justify-between gap-3 ${
              index > 0 ? "pt-3" : ""
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 p-2 flex items-center justify-center shrink-0">
                <img
                  src={tx.gateway === "stripe" ? stripeIcon : paypalIcon}
                  alt={tx.gateway}
                  className="w-full h-full object-contain"
                />
              </span>
              <div className="min-w-0">
                <h6 className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {tx.title}
                </h6>
                <p className="text-[11px] text-primary hover:underline cursor-pointer font-mono">
                  {tx.invoiceId}
                </p>
              </div>
            </div>

            <Badge
              variant="outline"
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-xs shrink-0 ${
                tx.type === "income"
                  ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300 border-emerald-300 dark:border-emerald-800"
                  : "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300 border-rose-300 dark:border-rose-800"
              }`}
            >
              {tx.amount}
            </Badge>
          </div>
        ))}
      </div>
    </div>
  );
};
