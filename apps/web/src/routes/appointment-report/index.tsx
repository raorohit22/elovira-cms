/**
 * @file index.tsx
 * @description Administration - Appointment Report route wired to live DB `/clinic/reports/appointments` and binary exports.
 * @module routes/appointment-report/index
 */

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { format } from "date-fns";
import { ChevronDown, Download, FileSpreadsheet, FileText } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@elovira/ui";
import { AppointmentReportFilterCard } from "@/features/administration/reports/components/AppointmentReportFilterCard";
import { AppointmentReportStatsCards } from "@/features/administration/reports/components/AppointmentReportStatsCards";
import { AppointmentReportTableView } from "@/features/administration/reports/components/AppointmentReportTableView";
import type {
  AppointmentReportFilter,
  AppointmentReportItem,
  AppointmentReportKPICardData,
  AppointmentReportStatus,
} from "@/features/administration/reports/types/appointment-report";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";

interface ApiApptReportRow {
  id: string;
  appointment_number?: string;
  status: string;
  start_time?: string;
  patient_first_name?: string;
  patient_last_name?: string;
  doctor_first_name?: string;
  doctor_last_name?: string;
  doctor_specialty?: string;
  branch_name?: string;
}

function adaptApiAppointmentReport(row: ApiApptReportRow): AppointmentReportItem {
  let status: AppointmentReportStatus = "Schedule";
  if (row.status === "COMPLETED") status = "Checked Out";
  else if (row.status === "IN_CONSULTATION") status = "Checked In";
  else if (row.status === "CONFIRMED") status = "Confirmed";
  else if (row.status === "CANCELLED") status = "Cancelled";

  const d = row.start_time ? new Date(row.start_time) : new Date();
  return {
    id: row.id,
    patientName: `${row.patient_first_name || ""} ${row.patient_last_name || ""}`.trim() || "Patient",
    dateTime: `${format(d, "dd MMM yyyy")}, ${format(d, "hh:mm a")}`,
    invoiceId: row.appointment_number || row.id,
    practitionerName: `Dr. ${row.doctor_first_name || ""} ${row.doctor_last_name || ""}`.trim(),
    designation: row.doctor_specialty || "General Medicine",
    location: row.branch_name || "Main Clinic",
    status,
  };
}

function AppointmentReportPage() {
  const { data: apiData } = useQuery<{ items: ApiApptReportRow[]; kpis: Record<string, number> }>({
    queryKey: ["clinic-appointment-report"],
    queryFn: () => apiClient.get("/clinic/reports/appointments"),
  });

  const [filters, setFilters] = useState<AppointmentReportFilter>({});
  const items = useMemo(() => (apiData?.items || []).map(adaptApiAppointmentReport), [apiData]);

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

  const kpis: AppointmentReportKPICardData[] = useMemo(() => {
    const total = filteredItems.length;
    const completed = filteredItems.filter((i) => i.status === "Checked Out" || i.status === "Confirmed").length;
    const cancelled = filteredItems.filter((i) => i.status === "Cancelled").length;
    const scheduled = filteredItems.filter((i) => i.status === "Schedule" || i.status === "Checked In").length;

    const bucketSeries = (predicate: (i: AppointmentReportItem) => boolean): number[] => {
      if (total === 0) return [0, 0, 0, 0, 0];
      const buckets = [0, 0, 0, 0, 0];
      filteredItems.forEach((item, idx) => {
        if (predicate(item)) {
          buckets[Math.min(4, Math.floor((idx * 5) / total))] += 1;
        }
      });
      const maxBucket = Math.max(...buckets, 1);
      return buckets.map((count) => Math.round((count / maxBucket) * 100));
    };

    return [
      { title: "Total Appointments", value: String(total), trendPercentage: "Live", isPositive: true, colorScheme: "primary", chartData: bucketSeries(() => true) },
      { title: "Completed", value: String(completed), trendPercentage: `${total ? Math.round((completed / total) * 100) : 0}%`, isPositive: true, colorScheme: "success", chartData: bucketSeries((i) => i.status === "Checked Out" || i.status === "Confirmed") },
      { title: "Cancelled", value: String(cancelled), trendPercentage: `${total ? Math.round((cancelled / total) * 100) : 0}%`, isPositive: false, colorScheme: "warning", chartData: bucketSeries((i) => i.status === "Cancelled") },
      { title: "Scheduled", value: String(scheduled), trendPercentage: `${total ? Math.round((scheduled / total) * 100) : 0}%`, isPositive: true, colorScheme: "danger", chartData: bucketSeries((i) => i.status === "Schedule" || i.status === "Checked In") },
    ];
  }, [filteredItems]);

  const handleExport = async (fmt: "pdf" | "xlsx" | "csv") => {
    try {
      await downloadProtectedFile(`/clinic/reports/export?type=appointments&format=${fmt}`, `appointment-report.${fmt}`);
      toast.success(`Downloaded Appointment Report (${fmt.toUpperCase()})`);
    } catch {
      toast.error("Failed to export Appointment Report");
    }
  };

  return (
    <div className="space-y-4">
      <PageHeader
        title="Appointment Report"
        breadcrumb={[{ title: "Administration" }, { title: "Reports" }, { title: "Appointment Report" }]}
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

      <AppointmentReportStatsCards cards={kpis} />
      <AppointmentReportFilterCard onApplyFilter={setFilters} onReset={() => setFilters({})} />
      <AppointmentReportTableView data={filteredItems} />
    </div>
  );
}

export default AppointmentReportPage;
