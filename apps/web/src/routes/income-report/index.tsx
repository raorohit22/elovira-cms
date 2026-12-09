/**
 * @file index.tsx
 * @description Administration - Income Report route wired to `/clinic/finance/income-report` and binary PDF/XLSX exports.
 * @module routes/income-report/index
 */

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { IncomeReportFilterCard } from "@/features/administration/reports/components/IncomeReportFilterCard";
import { IncomeReportStatsCards } from "@/features/administration/reports/components/IncomeReportStatsCards";
import { IncomeReportTableView } from "@/features/administration/reports/components/IncomeReportTableView";
import type { IncomeReportFilter, IncomeReportItem, IncomeReportKPICardData } from "@/features/administration/reports/types/income-report";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";

export const Route = createFileRoute("/income-report/")({
  component: IncomeReportPage,
});

function IncomeReportPage() {
  const { data: apiData } = useQuery<{
    items: IncomeReportItem[];
    kpis: IncomeReportKPICardData[];
  }>({
    queryKey: ["finance", "income-report"],
    queryFn: () => apiClient.get("/clinic/finance/income-report"),
  });

  const items = apiData?.items ?? [];
  const kpis = apiData?.kpis ?? [];
  const [filters, setFilters] = useState<IncomeReportFilter>({});

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (filters.receivedFrom && item.receivedFrom !== filters.receivedFrom) return false;
        if (filters.paymentMethod && item.paymentMethod !== filters.paymentMethod) return false;
        if (filters.status && item.status !== filters.status) return false;
        return true;
      }),
    [items, filters],
  );

  const handleExport = async (format: "pdf" | "xlsx" | "csv") => {
    try {
      await downloadProtectedFile(`/clinic/reports/export?type=income&format=${format}`, `income-report.${format}`);
      toast.success(`Downloaded Income Report (${format.toUpperCase()})`);
    } catch {
      toast.error("Failed to export Income Report");
    }
  };

  return (
    <div className="w-full space-y-4">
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

      <IncomeReportStatsCards stats={kpis} />
      <IncomeReportFilterCard onApplyFilter={setFilters} onReset={() => setFilters({})} />
      <IncomeReportTableView data={filteredItems} />
    </div>
  );
}

export default IncomeReportPage;
