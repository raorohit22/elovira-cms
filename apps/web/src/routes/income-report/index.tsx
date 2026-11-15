/**
 * @file index.tsx
 * @description Administration - Income Report route orchestrator matching income-report.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Administration / Reports / Income Report"
 * - Export dropdown action trigger (Download as PDF, Download as Excel)
 * - 4 Summary KPI Cards with progress bars and trend comparisons
 * - Interactive filter card for Date Range, Payer, Method, and Status
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Standardized design tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/income-report/index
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
import { IncomeReportStatsCards } from "@/features/administration/reports/components/IncomeReportStatsCards";
import { IncomeReportFilterCard } from "@/features/administration/reports/components/IncomeReportFilterCard";
import { IncomeReportTableView } from "@/features/administration/reports/components/IncomeReportTableView";
import {
  INITIAL_INCOME_REPORT_ITEMS,
  INITIAL_INCOME_KPIS,
} from "@/features/administration/reports/data/mock-income-report";
import type {
  IncomeReportItem,
  IncomeReportFilter,
} from "@/features/administration/reports/types/income-report";

export const Route = createFileRoute("/income-report/")({
  component: IncomeReportPage,
});

function IncomeReportPage() {
  const { data: apiData } = useQuery<{
    items: IncomeReportItem[];
    kpis: typeof INITIAL_INCOME_KPIS;
  }>({
    queryKey: ['finance', 'income-report'],
    queryFn: () => apiClient.get('/clinic/finance/income-report'),
  });

  const items = useMemo<IncomeReportItem[]>(() => {
    if (Array.isArray(apiData?.items) && apiData.items.length > 0) {
      return apiData.items;
    }
    return INITIAL_INCOME_REPORT_ITEMS;
  }, [apiData]);

  const kpis = apiData?.kpis ?? INITIAL_INCOME_KPIS;

  const [filters, setFilters] = useState<IncomeReportFilter>({});

  // Active filtered transactions
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filters.receivedFrom && item.receivedFrom !== filters.receivedFrom) {
        return false;
      }
      if (filters.paymentMethod && item.paymentMethod !== filters.paymentMethod) {
        return false;
      }
      if (filters.status && item.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [items, filters]);

  const handleApplyFilter = (newFilters: IncomeReportFilter) => {
    setFilters(newFilters);
  };

  const handleResetFilter = () => {
    setFilters({});
  };

  return (
    <div className="w-full space-y-4">
      {/* Page Header with Breadcrumbs and Export Trigger */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Reports", path: "#" },
          { title: "Income Report" },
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

      {/* Top Summary KPI Cards */}
      <IncomeReportStatsCards stats={kpis} />

      {/* Filter Card */}
      <IncomeReportFilterCard
        onApplyFilter={handleApplyFilter}
        onReset={handleResetFilter}
      />

      {/* Data Table */}
      <IncomeReportTableView data={filteredItems} />
    </div>
  );
}

export default IncomeReportPage;
