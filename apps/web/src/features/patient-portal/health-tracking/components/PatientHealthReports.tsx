/**
 * @file PatientHealthReports.tsx
 * @description Patient Health Reports repository with Monthly Vitals Overview chart, Report Status Donut, and reports table matching patient-health-reports.html.
 *
 * @module features/patient-portal/health-tracking/components/PatientHealthReports
 */

import React, { useState } from "react";
import ReactECharts from "echarts-for-react";
import { Search, Eye, Download, FileSpreadsheet, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useLayoutStore } from "@/store/layout";

interface HealthReportItem {
  id: string;
  name: string;
  type: string;
  doctor: string;
  date: string;
  status: "Normal" | "Elevated" | "Requires Review";
}

const REPORTS_DATA: HealthReportItem[] = [
  {
    id: "REP-4091",
    name: "Comprehensive Metabolic Panel (CMP)",
    type: "Lab Report",
    doctor: "Dr. Mick Thompson",
    date: "20 Apr 2025",
    status: "Normal",
  },
  {
    id: "REP-3950",
    name: "Lipid Profile & Cholesterol Assessment",
    type: "Lab Report",
    doctor: "Dr. Mick Thompson",
    date: "15 Apr 2025",
    status: "Elevated",
  },
  {
    id: "REP-3812",
    name: "Chest X-Ray (AP & Lateral View)",
    type: "Imaging Report",
    doctor: "Dr. Patricia Brown",
    date: "28 Mar 2025",
    status: "Normal",
  },
  {
    id: "REP-3741",
    name: "12-Lead Resting Electrocardiogram (ECG)",
    type: "Cardiology",
    doctor: "Dr. Mick Thompson",
    date: "10 Mar 2025",
    status: "Requires Review",
  },
  {
    id: "REP-3605",
    name: "Complete Blood Count (CBC) with Differential",
    type: "Lab Report",
    doctor: "Dr. Emily Carter",
    date: "18 Feb 2025",
    status: "Normal",
  },
];

export const PatientHealthReports: React.FC = () => {
  const [reports] = useState<HealthReportItem[]>(REPORTS_DATA);
  const [search, setSearch] = useState("");
  const [selectedType, setSelectedType] = useState("All Types");
  const [selectedReport, setSelectedReport] = useState<HealthReportItem | null>(null);

  const { themeMode } = useLayoutStore();
  const isDark = themeMode === "dark";

  // Monthly Vitals Overview Bar Chart
  const monthlyOverviewOption = {
    tooltip: { trigger: "axis" },
    grid: { left: "3%", right: "3%", bottom: "3%", top: "12%", containLabel: true },
    xAxis: {
      type: "category",
      data: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    yAxis: {
      type: "value",
      splitLine: { lineStyle: { color: isDark ? "#334155" : "#e2e8f0", type: "dashed" } },
      axisLabel: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Readings Logged",
        type: "bar",
        data: [14, 18, 22, 28, 20, 16],
        barWidth: 20,
        itemStyle: { color: "#3538CD", borderRadius: [3, 3, 0, 0] },
      },
    ],
  };

  // Report Status Donut
  const reportStatusOption = {
    tooltip: { trigger: "item" },
    legend: {
      bottom: "0%",
      left: "center",
      textStyle: { color: isDark ? "#94a3b8" : "#64748b", fontSize: 11 },
    },
    series: [
      {
        name: "Reports",
        type: "pie",
        radius: ["50%", "75%"],
        center: ["50%", "45%"],
        avoidLabelOverlap: false,
        label: { show: false },
        data: [
          { value: 18, name: "Normal", itemStyle: { color: "#10b981" } },
          { value: 4, name: "Elevated", itemStyle: { color: "#f59e0b" } },
          { value: 2, name: "Requires Review", itemStyle: { color: "#ef4444" } },
        ],
      },
    ],
  };

  const filteredReports = reports.filter((r) => {
    const matchesSearch =
      r.name.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase()) ||
      r.doctor.toLowerCase().includes(search.toLowerCase());

    if (!matchesSearch) return false;
    if (selectedType !== "All Types" && r.type !== selectedType) return false;
    return true;
  });

  const getStatusBadge = (status: HealthReportItem["status"]) => {
    switch (status) {
      case "Normal":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-emerald-50 dark:bg-emerald-950/40 text-emerald-600 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800">
            Normal
          </span>
        );
      case "Elevated":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-600 dark:text-amber-400 border border-amber-200 dark:border-amber-800">
            Elevated
          </span>
        );
      case "Requires Review":
        return (
          <span className="inline-flex items-center px-2 py-0.5 rounded-sm text-[11px] font-semibold bg-rose-50 dark:bg-rose-950/40 text-rose-600 dark:text-rose-400 border border-rose-200 dark:border-rose-800">
            Requires Review
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Analytics Row: Monthly Overview (8/12) + Report Status Donut (4/12) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
            Monthly Vitals Overview
          </h5>
          <p className="text-xs text-slate-500 mb-3">Diagnostic tests and screenings volume</p>
          <div className="h-[220px] w-full">
            <ReactECharts option={monthlyOverviewOption} style={{ height: "100%", width: "100%" }} />
          </div>
        </div>

        <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
          <h5 className="text-sm font-bold text-slate-900 dark:text-slate-100 mb-1">
            Report Status
          </h5>
          <p className="text-xs text-slate-500 mb-3">Diagnostic outcome breakdown</p>
          <div className="h-[220px] w-full">
            <ReactECharts option={reportStatusOption} style={{ height: "100%", width: "100%" }} />
          </div>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="relative w-full sm:w-72">
            <Search className="absolute left-2.5 top-2.5 h-3.5 w-3.5 text-slate-400" />
            <Input
              type="text"
              placeholder="Search reports or doctor..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="h-8 pl-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 bg-transparent"
            />
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="outline"
                  size="sm"
                  className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 flex items-center gap-1 font-medium text-slate-700 dark:text-slate-300"
                >
                  Type: {selectedType} <ChevronDown className="w-3 h-3 text-slate-400" />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-40 rounded-xs">
                {["All Types", "Lab Report", "Imaging Report", "Cardiology"].map((t) => (
                  <DropdownMenuItem
                    key={t}
                    onClick={() => setSelectedType(t)}
                    className="text-xs cursor-pointer"
                  >
                    {t}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </div>

      {/* Reports Table */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs bg-white dark:bg-slate-900 shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 dark:bg-slate-800/60 text-slate-500 dark:text-slate-400 font-semibold border-b border-slate-200 dark:border-slate-800">
              <tr>
                <th className="py-3 px-4">Report Name &amp; ID</th>
                <th className="py-3 px-4">Category</th>
                <th className="py-3 px-4">Ordering Doctor</th>
                <th className="py-3 px-4">Date</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {filteredReports.map((rep) => (
                <tr key={rep.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                  <td className="py-3 px-4">
                    <div className="flex items-center">
                      <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center shrink-0 mr-2.5">
                        <FileSpreadsheet className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-semibold text-slate-900 dark:text-slate-100 mb-0">
                          {rep.name}
                        </p>
                        <p className="text-[11px] text-slate-400 font-mono mb-0">
                          {rep.id}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="py-3 px-4">
                    <span className="inline-flex items-center px-2 py-0.5 rounded-xs text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                      {rep.type}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-medium text-slate-800 dark:text-slate-200">
                    {rep.doctor}
                  </td>
                  <td className="py-3 px-4 text-slate-700 dark:text-slate-300">
                    {rep.date}
                  </td>
                  <td className="py-3 px-4">
                    {getStatusBadge(rep.status)}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => setSelectedReport(rep)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="View Report"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </Button>
                      <Button
                        variant="outline"
                        size="icon"
                        onClick={() => toast.success(`Downloading PDF for ${rep.name}`)}
                        className="h-7 w-7 rounded-xs border-slate-200 dark:border-slate-700 shadow-xs text-slate-600 dark:text-slate-300"
                        title="Download PDF"
                      >
                        <Download className="w-3.5 h-3.5" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Report View Modal */}
      <Dialog open={!!selectedReport} onOpenChange={() => setSelectedReport(null)}>
        <DialogContent className="max-w-lg rounded-xs p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100 flex items-center justify-between">
              <span>{selectedReport?.name}</span>
              {selectedReport && getStatusBadge(selectedReport.status)}
            </DialogTitle>
          </DialogHeader>

          <div className="py-3 text-xs space-y-3">
            <div className="p-3 rounded-xs bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2">
              <div>
                <span className="text-slate-400 block">Report ID:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedReport?.id}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Ordering Physician:</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100">{selectedReport?.doctor}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Date of Test:</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedReport?.date}</span>
              </div>
              <div>
                <span className="text-slate-400 block">Category:</span>
                <span className="text-slate-800 dark:text-slate-200">{selectedReport?.type}</span>
              </div>
            </div>

            <div>
              <p className="font-semibold text-slate-900 dark:text-slate-100 mb-1">
                Clinical Finding Summary:
              </p>
              <p className="text-slate-600 dark:text-slate-300 leading-relaxed mb-0">
                All parameters recorded within reference intervals. Glucose fasting 92 mg/dL (Normal: 70-99). Electrolyte panel shows balanced sodium and potassium levels. Continue current dietary maintenance.
              </p>
            </div>
          </div>

          <DialogFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedReport(null)}
              className="h-8 text-xs rounded-xs"
            >
              Close
            </Button>
            <Button
              size="sm"
              onClick={() => {
                if (selectedReport) toast.success(`Downloading PDF for ${selectedReport.name}`);
                setSelectedReport(null);
              }}
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              <Download className="w-3.5 h-3.5 mr-1" /> Download PDF
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
