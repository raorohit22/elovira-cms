/**
 * @file IncomeReportFilterCard.tsx
 * @description Interactive filter card for Income Report matching lines 1350-1400 in income-report.html.
 *
 * Implements:
 * - Date Range input, Received From select, Payment Method select, Status select
 * - "Run Report" primary trigger button and "Reset" button
 * - Standardized design tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/administration/reports/components/IncomeReportFilterCard
 */

import React, { useMemo, useState } from "react";
import { Calendar, Play, RotateCcw } from "lucide-react";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { usePatients } from "@/lib/hooks/use-patients";
import type { IncomeReportFilter } from "../types/income-report";

const PAYMENT_METHOD_OPTIONS = [
  "All",
  "PayPal",
  "Debit Card",
  "Credit Card",
  "Bank Transfer",
  "Cash",
  "Cheque",
  "UPI",
];

const INCOME_STATUS_OPTIONS = ["All", "Received", "Pending", "Failed"];

export interface IncomeReportFilterCardProps {
  onApplyFilter: (filters: IncomeReportFilter) => void;
  onReset: () => void;
}

export const IncomeReportFilterCard: React.FC<IncomeReportFilterCardProps> = ({
  onApplyFilter,
  onReset,
}) => {
  const { data: patients = [] } = usePatients(1, 100);
  const payerOptions = useMemo(
    () => ["All", ...Array.from(new Set(patients.map((p) => `${p.firstName} ${p.lastName}`.trim()).filter(Boolean)))],
    [patients],
  );

  const [dateRange, setDateRange] = useState("");
  const [receivedFrom, setReceivedFrom] = useState("All");
  const [paymentMethod, setPaymentMethod] = useState("All");
  const [status, setStatus] = useState("All");

  const handleRunReport = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilter({
      dateRange: dateRange.trim(),
      receivedFrom: receivedFrom === "All" ? undefined : receivedFrom,
      paymentMethod: paymentMethod === "All" ? undefined : paymentMethod,
      status: status === "All" ? undefined : status,
    });
  };

  const handleResetFilters = () => {
    setDateRange("");
    setReceivedFrom("All");
    setPaymentMethod("All");
    setStatus("All");
    onReset();
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
      <form onSubmit={handleRunReport} className="space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Date Range */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Date Range
            </Label>
            <div className="relative">
              <Input
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                placeholder="dd/mm/yyyy - dd/mm/yyyy"
                className="h-8 text-xs pr-8 rounded-xs border-slate-200 dark:border-slate-800 shadow-xs"
              />
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* Received From */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Received From
            </Label>
            <Select value={receivedFrom} onValueChange={setReceivedFrom}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Payer" />
              </SelectTrigger>
              <SelectContent className="text-xs rounded-xs">
                {payerOptions.map((payer) => (
                  <SelectItem key={payer} value={payer}>
                    {payer}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Payment Method */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Payment Method
            </Label>
            <Select value={paymentMethod} onValueChange={setPaymentMethod}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Method" />
              </SelectTrigger>
              <SelectContent className="text-xs rounded-xs">
                {PAYMENT_METHOD_OPTIONS.map((method) => (
                  <SelectItem key={method} value={method}>
                    {method}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Status */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent className="text-xs rounded-xs">
                {INCOME_STATUS_OPTIONS.map((st) => (
                  <SelectItem key={st} value={st}>
                    {st}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Trigger Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="text-xs h-8 px-3 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 gap-1.5"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run Report
          </Button>
        </div>
      </form>
    </div>
  );
};
