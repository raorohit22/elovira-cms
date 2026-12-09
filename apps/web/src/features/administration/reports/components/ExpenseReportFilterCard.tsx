/**
 * @file ExpenseReportFilterCard.tsx
 * @description Interactive filter card for Expense Report matching lines 1342-1397 in expense-report.html.
 *
 * Implements:
 * - Date Range input, Category select, Purchased By select, Status select
 * - "Run Report" action trigger and "Reset" action trigger
 * - Standardized design tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module features/administration/reports/components/ExpenseReportFilterCard
 */

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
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
import { apiClient } from "@/lib/api-client";
import { useExpenseCategories } from "@/lib/hooks/use-finance";
import type { ExpenseReportFilter } from "../types/expense-report";

const EXPENSE_STATUS_OPTIONS = ["All", "Approved", "Pending", "Rejected"];

export interface ExpenseReportFilterCardProps {
  onApplyFilter: (filters: ExpenseReportFilter) => void;
  onReset: () => void;
}

export const ExpenseReportFilterCard: React.FC<ExpenseReportFilterCardProps> = ({
  onApplyFilter,
  onReset,
}) => {
  const { data: categories = [] } = useExpenseCategories();
  const { data: staffList = [] } = useQuery<Array<{ id: string; first_name?: string; last_name?: string; firstName?: string; lastName?: string }>>({
    queryKey: ["clinic-staff"],
    queryFn: () => apiClient.get("/clinic/staff"),
  });

  const categoryOptions = useMemo(
    () => ["All", ...Array.from(new Set(categories.map((c) => c.name).filter(Boolean)))],
    [categories],
  );
  const purchaserOptions = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set(
          staffList
            .map((s) => `${s.first_name || s.firstName || ""} ${s.last_name || s.lastName || ""}`.trim())
            .filter(Boolean),
        ),
      ),
    ],
    [staffList],
  );

  const [dateRange, setDateRange] = useState("");
  const [category, setCategory] = useState("All");
  const [purchasedBy, setPurchasedBy] = useState("All");
  const [status, setStatus] = useState("All");

  const handleRunReport = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilter({
      dateRange: dateRange.trim(),
      category: category === "All" ? undefined : category,
      purchasedBy: purchasedBy === "All" ? undefined : purchasedBy,
      status: status === "All" ? undefined : status,
    });
  };

  const handleResetFilters = () => {
    setDateRange("");
    setCategory("All");
    setPurchasedBy("All");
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
              Date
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

          {/* Category */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Category
            </Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent className="text-xs rounded-xs">
                {categoryOptions.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Purchased By */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Purchased By
            </Label>
            <Select value={purchasedBy} onValueChange={setPurchasedBy}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Purchaser" />
              </SelectTrigger>
              <SelectContent className="text-xs rounded-xs">
                {purchaserOptions.map((purchaser) => (
                  <SelectItem key={purchaser} value={purchaser}>
                    {purchaser}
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
                {EXPENSE_STATUS_OPTIONS.map((st) => (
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
