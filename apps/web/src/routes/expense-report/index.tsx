/**
 * @file index.tsx
 * @description Administration - Expense Report route wired to `/clinic/finance/expense-report` and binary PDF/XLSX exports.
 * @module routes/expense-report/index
 */

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ExpenseReportFilterCard } from "@/features/administration/reports/components/ExpenseReportFilterCard";
import { ExpenseReportStatsCards } from "@/features/administration/reports/components/ExpenseReportStatsCards";
import { ExpenseReportTableView } from "@/features/administration/reports/components/ExpenseReportTableView";
import type { ExpenseReportFilter, ExpenseReportItem, ExpenseReportKPICardData } from "@/features/administration/reports/types/expense-report";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";

export const Route = createFileRoute("/expense-report/")({
  component: ExpenseReportPage,
});

function ExpenseReportPage() {
  const { data: apiData } = useQuery<{
    items: ExpenseReportItem[];
    kpis: ExpenseReportKPICardData[];
  }>({
    queryKey: ["finance", "expense-report"],
    queryFn: () => apiClient.get("/clinic/finance/expense-report"),
  });

  const items = apiData?.items ?? [];
  const kpis = apiData?.kpis ?? [];
  const [filters, setFilters] = useState<ExpenseReportFilter>({});

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (filters.category && item.category !== filters.category) return false;
        if (filters.purchasedBy && item.purchasedBy !== filters.purchasedBy) return false;
        if (filters.status && item.status !== filters.status) return false;
        return true;
      }),
    [items, filters],
  );

  const handleExport = async (format: "pdf" | "xlsx" | "csv") => {
    try {
      await downloadProtectedFile(`/clinic/reports/export?type=expense&format=${format}`, `expense-report.${format}`);
      toast.success(`Downloaded Expense Report (${format.toUpperCase()})`);
    } catch {
      toast.error("Failed to export Expense Report");
    }
  };

  return (
    <div className="w-full space-y-4">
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
              <Button variant="outline" size="sm" className="h-8 px-3 text-xs font-normal rounded-sm shadow-xs gap-1.5">
                <Download className="w-3.5 h-3.5" />
                Export
                <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="text-xs rounded-xs">
              <DropdownMenuItem onClick={() => handleExport("pdf")} className="gap-2 cursor-pointer">
                <FileText className="w-3.5 h-3.5 text-rose-500" /> Download as PDF
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("xlsx")} className="gap-2 cursor-pointer">
                <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Download as Excel
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => handleExport("csv")} className="gap-2 cursor-pointer">
                <Download className="w-3.5 h-3.5 text-slate-500" /> Download as CSV
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        }
      />

      <ExpenseReportStatsCards stats={kpis} />
      <ExpenseReportFilterCard onApplyFilter={setFilters} onReset={() => setFilters({})} />
      <ExpenseReportTableView data={filteredItems} />
    </div>
  );
}

export default ExpenseReportPage;
