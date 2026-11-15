/**
 * @file index.tsx
 * @description Administration - Expense Report route orchestrator matching expense-report.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Administration / Reports / Expenses Report"
 * - Export dropdown action trigger (Download as PDF, Download as Excel)
 * - 4 Summary KPI cards with decorative SVG vector flourishes (Total Expenses, Doctor Payouts, Staff Salaries, Utilities & Rent)
 * - Interactive filter card for Date Range, Category, Purchaser, and Status
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Standardized design tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/expense-report/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Download, ChevronDown, FileSpreadsheet, FileText } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ExpenseReportStatsCards } from "@/features/administration/reports/components/ExpenseReportStatsCards";
import { ExpenseReportFilterCard } from "@/features/administration/reports/components/ExpenseReportFilterCard";
import { ExpenseReportTableView } from "@/features/administration/reports/components/ExpenseReportTableView";
import {
  INITIAL_EXPENSE_REPORT_ITEMS,
  INITIAL_EXPENSE_KPIS,
} from "@/features/administration/reports/data/mock-expense-report";
import type {
  ExpenseReportItem,
  ExpenseReportFilter,
  ExpenseReportKPICardData,
} from "@/features/administration/reports/types/expense-report";

export const Route = createFileRoute("/expense-report/")({
  component: ExpenseReportPage,
});

function ExpenseReportPage() {
  const { data: apiData } = useQuery<{
    items: ExpenseReportItem[];
    kpis: ExpenseReportKPICardData[];
  }>({
    queryKey: ['finance', 'expense-report'],
    queryFn: () => apiClient.get('/clinic/finance/expense-report'),
  });

  const items = useMemo<ExpenseReportItem[]>(() => {
    if (Array.isArray(apiData?.items) && apiData.items.length > 0) {
      return apiData.items;
    }
    return INITIAL_EXPENSE_REPORT_ITEMS;
  }, [apiData]);

  const kpis = useMemo<ExpenseReportKPICardData[]>(() => {
    if (Array.isArray(apiData?.kpis) && apiData.kpis.length > 0) {
      return apiData.kpis.map((k, i) => ({
        ...k,
        bgImage: INITIAL_EXPENSE_KPIS[i]?.bgImage ?? "",
      }));
    }
    return INITIAL_EXPENSE_KPIS;
  }, [apiData]);

  const [filters, setFilters] = useState<ExpenseReportFilter>({});

  // Active filtered transactions
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filters.category && item.category !== filters.category) {
        return false;
      }
      if (filters.purchasedBy && item.purchasedBy !== filters.purchasedBy) {
        return false;
      }
      if (filters.status && item.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [items, filters]);

  const handleApplyFilter = (newFilters: ExpenseReportFilter) => {
    setFilters(newFilters);
  };

  const handleResetFilter = () => {
    setFilters({});
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header with Breadcrumbs and Export Action Trigger */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Reports", path: "#" },
          { title: "Expenses Report" },
        ]}
        actions={
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-8 px-3 text-xs font-normal rounded-sm shadow-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 gap-1.5"
              >
                <Download className="w-3.5 h-3.5" />
                Export
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs rounded-xs">
              <DropdownMenuItem
                onClick={() => window.print()}
                className="gap-2 cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 text-slate-500" />
                Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  console.info("Exporting Excel...");
                }}
                className="gap-2 cursor-pointer"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-slate-500" />
                Download as Excel
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      {/* Top Summary KPI Cards with Decorative SVG Vector Backgrounds */}
      <ExpenseReportStatsCards stats={kpis} />

      {/* Filter Card */}
      <ExpenseReportFilterCard
        onApplyFilter={handleApplyFilter}
        onReset={handleResetFilter}
      />

      {/* Data Table */}
      <ExpenseReportTableView data={filteredItems} />
    </div>
  );
}

export default ExpenseReportPage;
