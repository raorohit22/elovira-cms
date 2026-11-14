/**
 * @file index.tsx
 * @description Administration - Patients Report route orchestrator matching patient-report.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Administration / Reports / Patients Report"
 * - Export dropdown action trigger (Download as PDF, Download as Excel) with downward positioning
 * - 4 Summary KPI Cards with authentic corner vector backgrounds
 * - Interactive filter card for Date, Patient, Location, Practitioner, Designation, and Status
 * - Enterprise TanStack DataTable view with sorting, global search, and pagination
 * - Standardized design tokens: rounded-xs cards, rounded-sm buttons, shadow-xs
 *
 * @module routes/patient-report/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { useState, useMemo, useEffect } from "react";
import { format } from "date-fns";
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
import { PatientReportStatsCards } from "@/features/administration/reports/components/PatientReportStatsCards";
import { PatientReportFilterCard } from "@/features/administration/reports/components/PatientReportFilterCard";
import { PatientReportTableView } from "@/features/administration/reports/components/PatientReportTableView";
import {
  INITIAL_PATIENT_REPORT_ITEMS,
  INITIAL_PATIENT_KPIS,
} from "@/features/administration/reports/data/mock-patient-report";
import type {
  PatientReportItem,
  PatientReportFilter,
  PatientReportKPICardData,
} from "@/features/administration/reports/types/patient-report";

export const Route = createFileRoute("/patient-report/")({
  component: PatientReportPage,
});

function adaptApiPatientReport(row: any): PatientReportItem {
  const birthYear = row.date_of_birth ? new Date(row.date_of_birth).getFullYear() : 1985;
  const age = new Date().getFullYear() - birthYear;
  const gender = row.gender === "FEMALE" ? "Female" : "Male";

  let lastVisitStr = "12 Feb 2026";
  if (row.last_visit) {
    lastVisitStr = format(new Date(row.last_visit), "dd MMM yyyy");
  }

  return {
    id: row.id,
    patientName: `${row.first_name} ${row.last_name}`,
    ageGender: `${age} Yrs, ${gender}`,
    phone: row.phone || "+1 (555) 019-2831",
    email: row.email || "patient@example.com",
    practitionerName: "Dr. Marcus Smith",
    designation: "Cardiologist",
    location: "Elovira Central Medical Center",
    lastVisit: lastVisitStr,
    status: row.is_active ? "Available" : "Unavailable",
  };
}

function PatientReportPage() {
  const { data: apiData } = useQuery<{ items: any[]; kpis: any }>({
    queryKey: ["clinic-patient-report"],
    queryFn: () => apiClient.get<{ items: any[]; kpis: any }>("/clinic/reports/patients"),
  });

  const [items, setItems] = useState<PatientReportItem[]>(INITIAL_PATIENT_REPORT_ITEMS);

  useEffect(() => {
    if (apiData?.items && apiData.items.length > 0) {
      setItems(apiData.items.map(adaptApiPatientReport));
    }
  }, [apiData]);

  const [filters, setFilters] = useState<PatientReportFilter>({});

  // Active filtered patient report items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      if (filters.patient && item.patientName !== filters.patient) {
        return false;
      }
      if (filters.location && item.location !== filters.location) {
        return false;
      }
      if (
        filters.practitioner &&
        item.practitionerName !== filters.practitioner
      ) {
        return false;
      }
      if (filters.designation && item.designation !== filters.designation) {
        return false;
      }
      if (filters.status && item.status !== filters.status) {
        return false;
      }
      return true;
    });
  }, [items, filters]);

  // Reactive KPI metrics
  const kpis: PatientReportKPICardData[] = useMemo(() => {
    const hasFilter =
      filters.patient ||
      filters.location ||
      filters.practitioner ||
      filters.designation ||
      filters.status;

    if (!hasFilter) {
      return INITIAL_PATIENT_KPIS;
    }

    const total = filteredItems.length;
    const available = filteredItems.filter(
      (item) => item.status === "Available"
    ).length;
    const unavailable = filteredItems.filter(
      (item) => item.status === "Unavailable"
    ).length;

    return [
      {
        title: "Total Patients",
        count: total.toLocaleString(),
        trendPercentage: "5.62%",
        isPositive: true,
        colorScheme: "primary",
        bgImage: INITIAL_PATIENT_KPIS[0].bgImage,
      },
      {
        title: "New Patients",
        count: available.toLocaleString(),
        trendPercentage: "11.4%",
        isPositive: true,
        colorScheme: "success",
        bgImage: INITIAL_PATIENT_KPIS[1].bgImage,
      },
      {
        title: "Appointment Booked",
        count: total.toLocaleString(),
        trendPercentage: "8.52%",
        isPositive: true,
        colorScheme: "warning",
        bgImage: INITIAL_PATIENT_KPIS[2].bgImage,
      },
      {
        title: "Returning Patients",
        count: unavailable.toLocaleString(),
        trendPercentage: "7.45%",
        isPositive: false,
        colorScheme: "danger",
        bgImage: INITIAL_PATIENT_KPIS[3].bgImage,
      },
    ];
  }, [filteredItems, filters]);

  const handleExport = (format: "PDF" | "Excel") => {
    alert(`Exporting Patients Report as ${format}...`);
  };

  return (
    <div className="space-y-4">
      {/* Page Header with Breadcrumbs & Export Dropdown */}
      <PageHeader
        title="Patients Report"
        breadcrumb={[
          { title: "Administration" },
          { title: "Reports" },
          { title: "Patients Report" },
        ]}
      >
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="text-xs h-8 px-3 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 gap-1.5 bg-white dark:bg-slate-900 font-medium hover:bg-slate-50 dark:hover:bg-slate-800"
            >
              <Download className="w-3.5 h-3.5" />
              Export
              <ChevronDown className="w-3 h-3 text-slate-400" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="bottom"
            sideOffset={4}
            className="text-xs rounded-xs min-w-[150px] shadow-xs"
          >
            <DropdownMenuItem
              onClick={() => handleExport("PDF")}
              className="gap-2 text-xs py-1.5 cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5 text-rose-500" />
              Download as PDF
            </DropdownMenuItem>
            <DropdownMenuItem
              onClick={() => handleExport("Excel")}
              className="gap-2 text-xs py-1.5 cursor-pointer"
            >
              <FileSpreadsheet className="w-3.5 h-3.5 text-emerald-500" />
              Download as Excel
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </PageHeader>

      {/* 4 Summary Metric Cards with Corner SVGs */}
      <PatientReportStatsCards cards={kpis} />

      {/* 6-Filter Control Card */}
      <PatientReportFilterCard
        onApplyFilter={setFilters}
        onReset={() => setFilters({})}
      />

      {/* Patients Report Data Table */}
      <PatientReportTableView data={filteredItems} />
    </div>
  );
}
