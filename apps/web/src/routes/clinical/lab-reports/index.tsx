/**
 * @file index.tsx
 * @description Clinical System Lab & Diagnostic Reports route component matching lab-reports.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and action buttons ("Lab Tests", "Upload Report")
 * - TanStack DataTable view with multi-select checkboxes and context actions
 * - ViewReportModal dialog (replaces #view_report drawer)
 *
 * @module routes/clinical/lab-reports/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FlaskConical, Upload } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { LabReportTableView } from "@/features/clinical/components/LabReportTableView";
import { ViewReportModal } from "@/features/clinical/components/ViewReportModal";
import { INITIAL_LAB_REPORTS } from "@/features/clinical/data/mock-clinical";
import type { LabReport } from "@/features/clinical/types/clinical";

export const Route = createFileRoute("/clinical/lab-reports/")({
  component: LabReportsPage,
});

function LabReportsPage() {
  const navigate = useNavigate();
  const [reports] = useState<LabReport[]>(INITIAL_LAB_REPORTS);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);

  // Handle View Report Details
  const handleViewReport = (report: LabReport) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  // Handle Download Report
  const handleDownloadReport = (report: LabReport) => {
    // Generate an anchor click to trigger download of a placeholder/blob
    const filename = report.fileName || `${report.reportId.toLowerCase().replace("#", "")}-report.pdf`;
    const element = document.createElement("a");
    const file = new Blob([`Laboratory Analysis Report: ${report.testName}\nPatient: ${report.patient.name}\nResult: ${report.result}\nReviewed By: ${report.reviewedBy}`], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = filename;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  return (
    <div className="w-full space-y-4">
      {/* Enterprise Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinical System", path: "#" },
          { title: "Lab & Diagnostics", path: "#" },
          { title: "Reports" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate({ to: "/clinical/lab-tests" })}
              className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
            >
              <FlaskConical className="w-3.5 h-3.5 mr-1.5" />
              Lab Tests
            </Button>
            <Button
              size="sm"
              onClick={() => navigate({ to: "/clinical/upload-reports" })}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
            >
              <Upload className="w-4 h-4 mr-1.5" />
              Upload Report
            </Button>
          </div>
        }
      />

      {/* Main TanStack Data Table */}
      <LabReportTableView
        reports={reports}
        onView={handleViewReport}
        onDownload={handleDownloadReport}
      />

      {/* View Report Modal */}
      <ViewReportModal
        isOpen={isViewModalOpen}
        report={selectedReport}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedReport(null);
        }}
        onDownload={handleDownloadReport}
      />
    </div>
  );
}

export default LabReportsPage;
