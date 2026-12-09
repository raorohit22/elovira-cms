/**
 * @file index.tsx
 * @description Administration - Patients Report route wired to live `/clinic/reports/patients` and binary exports.
 * @module routes/patient-report/index
 */

import { useMemo, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ChevronDown, Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { PatientReportFilterCard } from "@/features/administration/reports/components/PatientReportFilterCard";
import { PatientReportStatsCards } from "@/features/administration/reports/components/PatientReportStatsCards";
import { PatientReportTableView } from "@/features/administration/reports/components/PatientReportTableView";
import type { PatientReportFilter, PatientReportItem, PatientReportKPICardData } from "@/features/administration/reports/types/patient-report";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";

export const Route = createFileRoute("/patient-report/")({
  component: PatientReportPage,
});

interface ApiPatientReportRow {
  id: string;
  first_name: string;
  last_name: string;
  date_of_birth?: string;
  gender?: string;
  phone?: string;
  email?: string;
  city?: string;
  is_active: boolean;
  total_appointments?: number;
  last_visit?: string;
}

function adaptApiPatientReport(row: ApiPatientReportRow): PatientReportItem {
  const birthYear = row.date_of_birth ? new Date(row.date_of_birth).getFullYear() : 1990;
  const age = Math.max(0, new Date().getFullYear() - birthYear);
  const gender = row.gender === "FEMALE" ? "Female" : row.gender === "MALE" ? "Male" : "Other";

  return {
    id: row.id,
    patientName: `${row.first_name} ${row.last_name}`.trim(),
    ageGender: `${age} Yrs, ${gender}`,
    phone: row.phone || "-",
    email: row.email || "-",
    practitionerName: "Assigned Clinic",
    designation: "Outpatient",
    location: row.city || "Main Clinic",
    lastVisit: row.last_visit ? format(new Date(row.last_visit), "dd MMM yyyy") : "New",
    status: row.is_active ? "Available" : "Unavailable",
  };
}

function PatientReportPage() {
  const { data: apiData } = useQuery<{ items: ApiPatientReportRow[]; kpis: Record<string, number> }>({
    queryKey: ["clinic-patient-report"],
    queryFn: () => apiClient.get("/clinic/reports/patients"),
  });

  const [filters, setFilters] = useState<PatientReportFilter>({});
  const items = useMemo(() => (apiData?.items || []).map(adaptApiPatientReport), [apiData]);

  const filteredItems = useMemo(
    () =>
      items.filter((item) => {
        if (filters.patient && item.patientName !== filters.patient) return false;
        if (filters.location && item.location !== filters.location) return false;
        if (filters.practitioner && item.practitionerName !== filters.practitioner) return false;
        if (filters.designation && item.designation !== filters.designation) return false;
        if (filters.status && item.status !== filters.status) return false;
        return true;
      }),
    [items, filters],
  );

  const kpis: PatientReportKPICardData[] = useMemo(() => {
    const total = filteredItems.length;
    const active = filteredItems.filter((i) => i.status === "Available").length;
    const archived = filteredItems.filter((i) => i.status !== "Available").length;

    return [
      { title: "Total Patients", count: total.toLocaleString(), trendPercentage: "Live", isPositive: true, colorScheme: "primary", bgImage: "" },
      { title: "Active Records", count: active.toLocaleString(), trendPercentage: `${total ? Math.round((active / total) * 100) : 0}%`, isPositive: true, colorScheme: "success", bgImage: "" },
      { title: "Registered MRNs", count: total.toLocaleString(), trendPercentage: "Directory", isPositive: true, colorScheme: "warning", bgImage: "" },
      { title: "Archived", count: archived.toLocaleString(), trendPercentage: "Inactive", isPositive: false, colorScheme: "danger", bgImage: "" },
    ];
  }, [filteredItems]);

  const handleExport = async (fmt: "pdf" | "xlsx" | "csv") => {
    try {
      await downloadProtectedFile(`/clinic/reports/export?type=patients&format=${fmt}`, `patient-report.${fmt}`);
      toast.success(`Downloaded Patient Report (${fmt.toUpperCase()})`);
    } catch {
      toast.error("Failed to export Patient Report");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Patients Report"
        breadcrumb={[{ title: "Administration" }, { title: "Reports" }, { title: "Patients Report" }]}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" className="text-xs h-8 px-3 rounded-sm shadow-xs gap-1.5">
              <Download className="w-3.5 h-3.5" />
              Export
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" side="bottom" sideOffset={4} className="text-xs rounded-xs min-w-[150px] shadow-xs">
            <DropdownMenuItem onClick={() => handleExport("pdf")} className="gap-2 text-xs py-1.5 cursor-pointer">
              <FileText className="w-3.5 h-3.5 text-rose-500" /> Download as PDF
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("xlsx")} className="gap-2 text-xs py-1.5 cursor-pointer">
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" /> Download as Excel
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => handleExport("csv")} className="gap-2 text-xs py-1.5 cursor-pointer">
              <Download className="w-3.5 h-3.5 text-slate-500" /> Download as CSV
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PageHeader>

      <PatientReportStatsCards cards={kpis} />
      <PatientReportFilterCard onApplyFilter={setFilters} onReset={() => setFilters({})} />
      <PatientReportTableView data={filteredItems} />
    </div>
  );
}

export default PatientReportPage;
