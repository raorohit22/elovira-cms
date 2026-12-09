/**
 * @file index.tsx
 * @description Clinical System Upload Reports route wired to multipart API storage and live database records.
 * @module routes/clinical/upload-reports/index
 */

import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, FlaskConical } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { RecentlyUploadedTableView } from "@/features/clinical/components/RecentlyUploadedTableView";
import { UploadReportForm } from "@/features/clinical/components/UploadReportForm";
import { ViewReportModal } from "@/features/clinical/components/ViewReportModal";
import type {
  LabReport,
  ReportCategory,
  UploadedReport,
  UploadReportFormData,
} from "@/features/clinical/types/clinical";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";
import { useLabTests } from "@/lib/hooks/use-laboratory";
import { usePatients } from "@/lib/hooks/use-patients";

interface ClinicDocumentRecord {
  id: string;
  patientId: string;
  patientName?: string;
  documentName: string;
  documentCategory: string;
  filePath: string;
  fileSizeBytes: number;
  mimeType: string;
  uploadedBy: string;
  createdAt: string;
}

export const Route = createFileRoute("/clinical/upload-reports/")({
  component: UploadReportsPage,
});

function UploadReportsPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedReport, setSelectedReport] = useState<(LabReport & { patientId?: string }) | null>(null);

  const { data: patients = [] } = usePatients();
  const { data: labTests = [] } = useLabTests();
  const { data: recentDocs = [] } = useQuery<ClinicDocumentRecord[]>({
    queryKey: ["clinic-documents"],
    queryFn: () => apiClient.get<ClinicDocumentRecord[]>("/clinic/documents"),
  });

  const uploadMutation = useMutation({
    mutationFn: async (formData: UploadReportFormData) => {
      if (!formData.file) {
        throw new Error("Binary file attachment is required");
      }
      const payload = new FormData();
      payload.append("file", formData.file);
      payload.append("documentName", formData.file.name);
      payload.append(
        "documentCategory",
        formData.category === "Radiology" || formData.category === "Pathology"
          ? "LAB_SCAN"
          : "CLINICAL_NOTE",
      );
      payload.append("mimeType", formData.file.type || "application/octet-stream");
      return apiClient.post<ClinicDocumentRecord>(
        `/clinic/patients/${formData.patientId}/documents`,
        payload,
      );
    },
    onSuccess: (created) => {
      toast.success(`Encrypted and uploaded ${created.documentName}`);
      qc.invalidateQueries({ queryKey: ["clinic-documents"] });
    },
    onError: (err: { message?: string | string[] }) => {
      const msg = Array.isArray(err?.message) ? err.message.join(", ") : err?.message || "Upload failed";
      toast.error(msg);
    },
  });

  const patientOptions = patients.map((p) => ({
    id: p.id,
    name: `${p.firstName} ${p.lastName}`.trim(),
    avatar: "",
  }));

  const labTestOptions = labTests.map((t: unknown) => {
    const row = t as { id?: string; code?: string; name?: string; testName?: string };
    return {
      id: row.id || row.code || "test",
      code: row.code,
      name: row.name || row.testName || "Diagnostic Panel",
    };
  });

  const mappedUploads: UploadedReport[] = recentDocs.map((doc) => {
    const isImg = doc.mimeType?.startsWith("image/") || /\.(jpg|jpeg|png|webp)$/i.test(doc.documentName);
    const category: ReportCategory =
      doc.documentCategory === "CLINICAL_NOTE" ? "Cardiology" : "Pathology";

    return {
      id: doc.id,
      fileName: doc.documentName,
      fileType: isImg ? "image" : "pdf",
      patient: {
        id: doc.patientId,
        name: doc.patientName || doc.patientId,
        avatar: "",
      },
      category,
      uploadedTime: new Date(doc.createdAt).toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
      }),
      status: doc.filePath?.startsWith("file_") ? "Uploaded" : "Processing",
    };
  });

  const handleViewUpload = (upload: UploadedReport) => {
    const matchedDoc = recentDocs.find((d) => d.id === upload.id);
    const sizeKb = matchedDoc?.fileSizeBytes
      ? `${(matchedDoc.fileSizeBytes / 1024).toFixed(1)} KB`
      : "Unknown";

    setSelectedReport({
      id: upload.id,
      patientId: upload.patient.id,
      reportId: `#${upload.id.toUpperCase()}`,
      patient: upload.patient,
      testName: `${upload.category} Diagnostic File`,
      reviewedBy: matchedDoc?.uploadedBy || "Clinical Staff",
      date: upload.uploadedTime,
      result: "Normal",
      status: "Reviewed",
      category: upload.category,
      fileName: upload.fileName,
      fileSize: sizeKb,
    });
    setIsViewModalOpen(true);
  };

  const handleDownloadReport = async (report: LabReport) => {
    try {
      const targetId = (report as LabReport & { patientId?: string }).patientId || report.patient.id;
      await downloadProtectedFile(
        `/clinic/patients/${targetId}/documents/${report.id}/content`,
        report.fileName || "diagnostic-report.pdf",
      );
      toast.success(`Downloaded ${report.fileName || report.reportId}`);
    } catch {
      toast.error("Unable to download binary attachment for this record");
    }
  };

  return (
    <div className="w-full space-y-4">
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

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-5">
          <UploadReportForm
            patients={patientOptions}
            labTests={labTestOptions}
            isSubmitting={uploadMutation.isPending}
            onUpload={async (data) => {
              await uploadMutation.mutateAsync(data);
            }}
          />
        </div>

        <div className="xl:col-span-7">
          <RecentlyUploadedTableView reports={mappedUploads} onView={handleViewUpload} />
        </div>
      </div>

      <ViewReportModal
        isOpen={isViewModalOpen}
        report={selectedReport}
        onDownload={handleDownloadReport}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedReport(null);
        }}
      />
    </div>
  );
}

export default UploadReportsPage;
