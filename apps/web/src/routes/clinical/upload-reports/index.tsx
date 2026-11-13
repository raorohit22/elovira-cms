/**
 * @file index.tsx
 * @description Clinical System Upload Reports route component matching upload-reports.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and navigation actions ("Lab Tests", "View Reports")
 * - 2-Column responsive layout (Upload New Report form + Recently Uploaded files table)
 * - Dynamic report upload state handling
 * - ViewReportModal for inspecting recently uploaded files
 *
 * @module routes/clinical/upload-reports/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { FlaskConical, FileText } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";

import { UploadReportForm } from "@/features/clinical/components/UploadReportForm";
import { RecentlyUploadedTableView } from "@/features/clinical/components/RecentlyUploadedTableView";
import { ViewReportModal } from "@/features/clinical/components/ViewReportModal";
import {
  CLINICAL_PATIENTS,
  INITIAL_RECENT_UPLOADS,
} from "@/features/clinical/data/mock-clinical";
import type {
  LabReport,
  UploadedReport,
  UploadReportFormData,
} from "@/features/clinical/types/clinical";

export const Route = createFileRoute("/clinical/upload-reports/")({
  component: UploadReportsPage,
});

function UploadReportsPage() {
  const navigate = useNavigate();
  const [recentUploads, setRecentUploads] = useState<UploadedReport[]>(INITIAL_RECENT_UPLOADS);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<LabReport | null>(null);

  // Handle New Report Upload
  const handleUpload = (formData: UploadReportFormData) => {
    const patient = CLINICAL_PATIENTS.find((p) => p.id === formData.patientId) || CLINICAL_PATIENTS[0];
    const isImage = formData.fileName?.match(/\.(jpg|jpeg|png)$/i);

    const newUpload: UploadedReport = {
      id: `up-${Date.now()}`,
      fileName: formData.fileName || "clinical-report.pdf",
      fileType: isImage ? "image" : "pdf",
      patient,
      category: formData.category,
      uploadedTime: "Just now",
      status: "Uploaded",
      result: formData.result,
      remarks: formData.remarks,
    };

    setRecentUploads((prev) => [newUpload, ...prev]);
  };

  // Handle View Uploaded Report
  const handleViewUpload = (upload: UploadedReport) => {
    setSelectedReport({
      id: upload.id,
      reportId: `#RP-${Math.floor(1000 + Math.random() * 9000)}`,
      patient: upload.patient,
      testName: `${upload.category} Evaluation`,
      reviewedBy: "Dr. Michael Smith",
      date: "Today",
      result: upload.result || "Normal",
      status: "Reviewed",
      category: upload.category,
      fileName: upload.fileName,
      fileSize: "2.4 MB",
    });
    setIsViewModalOpen(true);
  };

  return (
    <div className="w-full space-y-4">
      {/* Enterprise Page Header */}
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinical System", path: "#" },
          { title: "Lab & Diagnostics", path: "#" },
          { title: "Upload Reports" },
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
              variant="outline"
              size="sm"
              onClick={() => navigate({ to: "/clinical/lab-reports" })}
              className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              View Reports
            </Button>
          </div>
        }
      />

      {/* 2-Column Responsive Layout matching upload-reports.html */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column: Upload New Report Form */}
        <div className="xl:col-span-5">
          <UploadReportForm onUpload={handleUpload} />
        </div>

        {/* Right Column: Recently Uploaded Files Table */}
        <div className="xl:col-span-7">
          <RecentlyUploadedTableView
            reports={recentUploads}
            onView={handleViewUpload}
          />
        </div>
      </div>

      {/* View Report Modal */}
      <ViewReportModal
        isOpen={isViewModalOpen}
        report={selectedReport}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedReport(null);
        }}
      />
    </div>
  );
}

export default UploadReportsPage;
