/**
 * @file index.tsx
 * @description Administration - Profit & Loss Report route wired to live `/clinic/finance/profit-loss` and real PDF/XLSX exports.
 * @module routes/profit-and-loss/index
 */

import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Check, ChevronDown, Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { ProfitLossStatsCards } from "@/features/administration/reports/components/ProfitLossStatsCards";
import { ProfitLossTableView } from "@/features/administration/reports/components/ProfitLossTableView";
import type {
  ProfitLossKPICardData,
  ProfitLossStatementRow,
} from "@/features/administration/reports/types/profit-loss";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";

export const Route = createFileRoute("/profit-and-loss/")({
  component: ProfitAndLossPage,
});

function ProfitAndLossPage() {
  const [selectedYear, setSelectedYear] = useState("2026");

  const { data: apiData } = useQuery<{
    kpis: ProfitLossKPICardData[];
    rows: ProfitLossStatementRow[];
  }>({
    queryKey: ["finance", "profit-loss", selectedYear],
    queryFn: () => apiClient.get(`/clinic/finance/profit-loss?year=${selectedYear}`),
  });

  const kpis = apiData?.kpis ?? [];
  const statementRows = apiData?.rows ?? [];

  const handleExport = async (format: "pdf" | "xlsx" | "csv") => {
    try {
      await downloadProtectedFile(
        `/clinic/reports/export?type=profit-loss&format=${format}&year=${selectedYear}`,
        `profit-and-loss-${selectedYear}.${format}`,
      );
      toast.success(`Downloaded Profit & Loss (${format.toUpperCase()})`);
    } catch {
      toast.error("Failed to export Profit & Loss statement");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Administration", path: "#" },
          { title: "Reports", path: "#" },
          { title: "Profit & Loss Report" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" size="sm" className="h-8 px-3 text-xs font-normal rounded-sm shadow-xs gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  <span>FY {selectedYear}</span>
                  <ChevronDown className="w-3.5 h-3.5 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" side="bottom" sideOffset={4} className="text-xs rounded-xs w-[120px]">
                {["2026", "2025", "2024"].map((year) => (
                  <DropdownMenuItem key={year} onClick={() => setSelectedYear(year)} className="cursor-pointer flex items-center justify-between">
                    <span>FY {year}</span>
                    {selectedYear === year && <Check className="w-3.5 h-3.5 text-primary" />}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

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
                  <FileText className="w-3.5 h-3.5 text-rose-500" />
                  Download as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("xlsx")} className="gap-2 cursor-pointer">
                  <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
                  Download as Excel
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => handleExport("csv")} className="gap-2 cursor-pointer">
                  <Download className="w-3.5 h-3.5 text-slate-500" />
                  Download as CSV
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        }
      />

      <ProfitLossStatsCards stats={kpis} />
      <ProfitLossTableView rows={statementRows} />
    </div>
  );
}

export default ProfitAndLossPage;
