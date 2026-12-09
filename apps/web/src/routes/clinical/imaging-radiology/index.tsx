/**
 * @file index.tsx
 * @description Live RIS & PACS Radiology Orders route backed strictly by `/clinic/radiology/orders`.
 * @module routes/clinical/imaging-radiology/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { FileText, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ImagingGrid } from "@/features/clinical/components/ImagingGrid";
import { RequestImagingModal, type CreateRadiologyOrderInput } from "@/features/clinical/components/RequestImagingModal";
import { ViewImagingModal, type ExtendedImagingStudy } from "@/features/clinical/components/ViewImagingModal";
import type { ImagingModality, ImagingStatus } from "@/features/clinical/types/clinical";
import { apiClient, downloadProtectedFile } from "@/lib/api-client";

export const Route = createFileRoute("/clinical/imaging-radiology/")({
  component: ImagingRadiologyPage,
});

function adaptApiRadiologyStudy(r: Record<string, unknown>): ExtendedImagingStudy {
  const patientRaw = (r.patient as Record<string, unknown>) || {};
  const modalityRaw = String(r.modality ?? "X-Ray");
  const modality: ImagingModality =
    modalityRaw.includes("MRI") ? "MRI" :
    modalityRaw.includes("CT") ? "CT Scan" :
    modalityRaw.includes("Ultra") ? "Ultrasound" : "X-Ray";

  const statusRaw = String(r.status ?? "ORDERED").toUpperCase();
  const status: ImagingStatus =
    statusRaw.includes("REPORT") ? "Reported" :
    statusRaw.includes("COMPLET") ? "Pending Review" : "Scheduled";

  return {
    id: String(r.id),
    studyId: String(r.studyId ?? r.orderNumber ?? r.id),
    studyName: String(r.studyName ?? `${r.bodyArea || "Chest"} ${modality}`),
    modality,
    patient: {
      id: String(patientRaw.id ?? ""),
      name: String(patientRaw.name ?? "Patient"),
      avatar: "",
      gender: "Unknown",
      age: 0,
    },
    referredBy: String(r.referredBy ?? "Attending Physician"),
    date: String(r.date ?? "-"),
    priority: r.priority === "Urgent" ? "Urgent" : "Routine",
    status,
    bodyArea: String(r.bodyArea ?? "General"),
    indication: String(r.indication ?? ""),
    dicomStudyUid: r.dicomStudyUid ? String(r.dicomStudyUid) : null,
    studyFileId: r.studyFileId ? String(r.studyFileId) : null,
    report: (r.report as { findings?: string; impression?: string } | null) || null,
  };
}

function ImagingRadiologyPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { data: apiData = [] } = useQuery<Record<string, unknown>[]>({
    queryKey: ["radiology", "orders"],
    queryFn: () => apiClient.get("/clinic/radiology/orders"),
  });

  const studies = useMemo<ExtendedImagingStudy[]>(
    () => (Array.isArray(apiData) ? apiData.map(adaptApiRadiologyStudy) : []),
    [apiData],
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [modalityFilter, setModalityFilter] = useState("all");
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [selectedStudyId, setSelectedStudyId] = useState<string | null>(null);

  const selectedStudy = useMemo(
    () => studies.find((s) => s.id === selectedStudyId) || null,
    [studies, selectedStudyId],
  );

  const createOrder = useMutation({
    mutationFn: (input: CreateRadiologyOrderInput) => apiClient.post("/clinic/radiology/orders", input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["radiology", "orders"] });
      toast.success("Radiology imaging order created");
    },
    onError: () => toast.error("Failed to create radiology order"),
  });

  const filteredStudies = useMemo(
    () =>
      studies.filter((s) => {
        const q = searchQuery.toLowerCase();
        const matchesSearch =
          s.studyName.toLowerCase().includes(q) ||
          s.patient.name.toLowerCase().includes(q) ||
          s.studyId.toLowerCase().includes(q);
        const matchesModality = modalityFilter === "all" || s.modality === modalityFilter;
        return matchesSearch && matchesModality;
      }),
    [studies, searchQuery, modalityFilter],
  );

  const handleDownloadFullRes = async (study: ExtendedImagingStudy) => {
    try {
      await downloadProtectedFile(
        `/clinic/radiology/orders/${study.id}/image`,
        `${study.studyId.replace("#", "")}.dcm`,
      );
      toast.success("Imaging study downloaded");
    } catch {
      toast.error("No imaging file attached to this study yet");
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[
          { title: "Clinical System", path: "#" },
          { title: "Lab & Diagnostics", path: "#" },
          { title: "Imaging (RIS & PACS)" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => navigate({ to: "/clinical/lab-reports" })} className="text-xs gap-1.5">
              <FileText className="w-3.5 h-3.5" /> View Reports
            </Button>
            <Button size="sm" onClick={() => setIsRequestModalOpen(true)} className="bg-primary text-white text-xs gap-1.5">
              <Plus className="w-4 h-4" /> Request Imaging
            </Button>
          </div>
        }
      />

      <div className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 p-4 flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input placeholder="Search patient or study..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="pl-8 h-9 text-xs" />
        </div>
        <Select value={modalityFilter} onValueChange={setModalityFilter}>
          <SelectTrigger className="w-full sm:w-44 h-9 text-xs"><SelectValue placeholder="All Modalities" /></SelectTrigger>
          <SelectContent className="z-[1100]">
            <SelectItem value="all">All Modalities</SelectItem>
            <SelectItem value="X-Ray">X-Ray</SelectItem>
            <SelectItem value="MRI">MRI</SelectItem>
            <SelectItem value="CT Scan">CT Scan</SelectItem>
            <SelectItem value="Ultrasound">Ultrasound</SelectItem>
          </SelectContent>
        </Select>
      </div>

      <ImagingGrid studies={filteredStudies} onViewStudy={(s) => setSelectedStudyId(s.id)} />

      <RequestImagingModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onRequest={(input) => createOrder.mutate(input)}
      />
      <ViewImagingModal
        isOpen={Boolean(selectedStudy)}
        study={selectedStudy}
        onClose={() => setSelectedStudyId(null)}
        onDownload={handleDownloadFullRes}
        onUpdated={() => qc.invalidateQueries({ queryKey: ["radiology", "orders"] })}
      />
    </div>
  );
}

export default ImagingRadiologyPage;
