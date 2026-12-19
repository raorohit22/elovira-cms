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

import { useNavigate } from "react-router";
import { useState, useMemo } from "react";
import { FlaskConical, Upload } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button, toast } from "@elovira/ui";
import { downloadProtectedFile } from "@/lib/api-client";
import { PrintPreviewDialog } from "@/features/documents/components/PrintPreviewDialog";

import { LabReportTableView } from "@/features/clinical/components/LabReportTableView";
import { ViewReportModal } from "@/features/clinical/components/ViewReportModal";
import { useLabOrders } from "@/lib/hooks/use-laboratory";
import type { LabReport, ReportResult } from "@/features/clinical/types/clinical";

function adaptApiLabReport(order: Record<string, unknown>): LabReport {
  const tests = Array.isArray(order.tests) ? order.tests : [];
  const firstTest = tests[0] as Record<string, unknown> | undefined;
  const testName = String(firstTest?.name ?? order.testName ?? "Laboratory Analysis");

  const orderNum = String(order.orderNumber ?? "");
  const reportId = orderNum ? `#RP-${orderNum.replace("LAB-ORD-2026-", "")}` : String(order.reportId ?? `#RP-${String(order.id ?? '').slice(0, 4)}`);

  const dateRaw = order.verifiedAt || order.createdAt || order.completedAt || order.orderedAt;
  const date = dateRaw
    ? new Date(String(dateRaw)).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      })
    : "27 May 2025";

  const interp = String(order.resultInterpretation ?? "").toUpperCase();
  const result: ReportResult = interp.includes("CRIT") ? "Critical" : interp.includes("ABNORM") ? "Abnormal" : "Normal";
  const isReviewed = !!order.verifiedBy || String(order.status ?? "").toUpperCase() === "VERIFIED";

  return {
    id: String(order.id ?? `lr-${Math.random()}`),
    reportId,
    patient: {
      id: String(order.patientId ?? ""),
      name: String(order.patientName ?? "Patient"),
      avatar: "",
    },
    testName,
    reviewedBy: String(order.verifiedBy ?? order.doctorName ?? "Lab Reviewer"),
    date,
    result,
    status: isReviewed ? "Reviewed" : "Pending Review",
    category: "Pathology",
  };
}

function LabReportsPage() {
  const navigate = useNavigate();
  const { data: apiData } = useLabOrders();

  const reports = useMemo<LabReport[]>(() => {
    if (Array.isArray(apiData) && apiData.length > 0) {
      return apiData.map((o) => adaptApiLabReport(o as unknown as Record<string, unknown>));
    }
    return [];
  }, [apiData]);

  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);
  const [printReport, setPrintReport] = useState<LabReport | null>(null);

  // Handle View Report Details
  const handleViewReport = (report: LabReport) => {
    setSelectedReport(report);
    setIsViewModalOpen(true);
  };

  // Handle Download Genuine PDF Report
  const handleDownloadReport = async (report: LabReport) => {
    const filename = report.fileName || `${report.reportId.toLowerCase().replace("#", "")}-report.pdf`;
    try {
      await downloadProtectedFile(`/clinic/lab-orders/${report.id}/pdf`, filename);
      toast.success(`Downloaded ${filename}`);
    } catch {
      toast.error("Unable to download laboratory PDF report");
    }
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
              onClick={() => navigate("/clinical/lab-tests")}
              className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
            >
              <FlaskConical className="w-3.5 h-3.5 mr-1.5" />
              Lab Tests
            </Button>
            <Button
              size="sm"
              onClick={() => navigate("/clinical/upload-reports")}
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
        onPrint={(report) => {
          setIsViewModalOpen(false);
          setPrintReport(report);
        }}
      />

      {printReport && (
        <PrintPreviewDialog
          isOpen={Boolean(printReport)}
          onClose={() => setPrintReport(null)}
          title={`Lab Report — ${printReport.reportId}`}
          renderRequest={{
            documentType: "clinical_lab_report",
            templateCode: "CLINICAL_LAB_REPORT",
            entityId: printReport.id,
            context: {
              orderNumber: printReport.reportId,
              testName: printReport.testName,
              status: printReport.status,
              resultValue: printReport.result,
              resultInterpretation: printReport.status,
              patient: { name: printReport.patient.name, mrn: printReport.patient.id },
              document: { number: printReport.reportId, date: printReport.date },
            },
          }}
        />
      )}
    </div>
  );
}

export default LabReportsPage;
