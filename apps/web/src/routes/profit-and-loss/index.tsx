/**
 * @file index.tsx
 * @description Administration - Profit & Loss Report route orchestrator matching profit-and-loss.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Administration / Reports / Profit & Loss Report"
 * - Export dropdown action trigger (Download as PDF, Download as Excel)
 * - 4 Summary KPI cards with circular badges and percentage comparison boxes
 * - Financial period selector bar (Fiscal Year 2025, 2024, etc.)
 * - Structured Profit & Loss Statement table with distinct hierarchy for income, expenses, gross profit, and net income
 * - Standardized design tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/profit-and-loss/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/api-client";
import { Download, ChevronDown, FileSpreadsheet, FileText, Calendar, Check } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { ProfitLossStatsCards } from "@/features/administration/reports/components/ProfitLossStatsCards";
import { ProfitLossTableView } from "@/features/administration/reports/components/ProfitLossTableView";
import {
  INITIAL_PROFIT_LOSS_KPIS,
  INITIAL_PROFIT_LOSS_ROWS,
} from "@/features/administration/reports/data/mock-profit-loss";

export const Route = createFileRoute("/profit-and-loss/")({
  component: ProfitAndLossPage,
});

function ProfitAndLossPage() {
  const [selectedYear, setSelectedYear] = useState("2026");

  const { data: apiData } = useQuery<{
    kpis: typeof INITIAL_PROFIT_LOSS_KPIS;
    rows: typeof INITIAL_PROFIT_LOSS_ROWS;
  }>({
    queryKey: ['finance', 'profit-loss', selectedYear],
    queryFn: () => apiClient.get(`/clinic/finance/profit-loss?year=${selectedYear}`),
  });

  const kpis = apiData?.kpis ?? INITIAL_PROFIT_LOSS_KPIS;
  const statementRows = apiData?.rows ?? INITIAL_PROFIT_LOSS_ROWS;

  return (
    <div className="w-full space-y-4">
      {/* Page Header with Breadcrumbs and Export Action Trigger */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Reports", path: "#" },
          { title: "Profit & Loss Report" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            {/* Fiscal Year Dropdown (Anchored to bottom with sideOffset) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 px-3 text-xs font-normal rounded-sm shadow-xs border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>FY {selectedYear}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                align="end"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs w-[120px]"
              >
                {["2025", "2024", "2023"].map((year) => (
                  <DropdownMenuItem
                    key={year}
                    onClick={() => setSelectedYear(year)}
                    className="cursor-pointer flex items-center justify-between"
                  >
                    <span>FY {year}</span>
                    {selectedYear === year && (
                      <Check className="w-3.5 h-3.5 text-primary" />
                    )}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Export Dropdown */}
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
          </div>
        }
      />

      {/* Top Summary KPI Cards */}
      <ProfitLossStatsCards stats={kpis} />

      {/* Profit & Loss Statement Table */}
      <ProfitLossTableView rows={statementRows} />
    </div>
  );
}

export default ProfitAndLossPage;
