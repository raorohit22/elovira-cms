/**
 * @file index.tsx
 * @description Clinical System Imaging (Radiology) route component matching imaging-radiology.html.
 *
 * Implements:
 * - Enterprise PageHeader with breadcrumbs and action buttons ("View Reports", "+ Request Imaging")
 * - Filter bar with Search input and Modality select filter
 * - High-fidelity Card Grid view with radiograph previews and modality badges
 * - RequestImagingModal dialog (replaces #request_imaging drawer)
 * - ViewImagingModal dialog (replaces #view_imaging drawer)
 *
 * @module routes/clinical/imaging-radiology/index
 */

import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Plus, FileText, Search } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { ImagingGrid } from "@/features/clinical/components/ImagingGrid";
import { RequestImagingModal } from "@/features/clinical/components/RequestImagingModal";
import { ViewImagingModal } from "@/features/clinical/components/ViewImagingModal";
import {
  CLINICAL_PATIENTS,
  INITIAL_IMAGING_STUDIES,
} from "@/features/clinical/data/mock-clinical";
import type {
  ImagingStudy,
  RequestImagingFormData,
} from "@/features/clinical/types/clinical";

import studyBg01 from "@/assets/img/bg/delete-modal-bg-01.png";

export const Route = createFileRoute("/clinical/imaging-radiology/")({
  component: ImagingRadiologyPage,
});

function ImagingRadiologyPage() {
  const navigate = useNavigate();
  const [studies, setStudies] = useState<ImagingStudy[]>(INITIAL_IMAGING_STUDIES);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalityFilter, setModalityFilter] = useState("all");
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  const [isViewModalOpen, setIsViewModalOpen] = useState(false);
  const [selectedStudy, setSelectedStudy] = useState<ImagingStudy | null>(null);

  // Filtered Studies
  const filteredStudies = useMemo(() => {
    return studies.filter((s) => {
      const matchesSearch =
        s.studyName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.patient.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        s.studyId.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesModality =
        modalityFilter === "all" || s.modality === modalityFilter;

      return matchesSearch && matchesModality;
    });
  }, [studies, searchQuery, modalityFilter]);

  // Handle Request New Imaging Study
  const handleRequestStudy = (formData: RequestImagingFormData) => {
    const patient = CLINICAL_PATIENTS.find((p) => p.id === formData.patientId) || CLINICAL_PATIENTS[0];
    const nextNumber = studies.length + 4501;

    const newStudy: ImagingStudy = {
      id: `im-${Date.now()}`,
      studyId: `#IM-${nextNumber}`,
      studyName: `${formData.bodyArea} ${formData.modality}`,
      modality: formData.modality,
      patient,
      referredBy: formData.referredBy,
      date: formData.date,
      priority: formData.priority,
      status: "Scheduled",
      bodyArea: formData.bodyArea,
      indication: formData.indication,
      imageThumbnail: studyBg01,
    };

    setStudies((prev) => [newStudy, ...prev]);
  };

  // Handle View Study Details
  const handleViewStudy = (study: ImagingStudy) => {
    setSelectedStudy(study);
    setIsViewModalOpen(true);
  };

  // Handle Download Full Resolution
  const handleDownloadFullRes = (study: ImagingStudy) => {
    const element = document.createElement("a");
    const file = new Blob([`DICOM Image Export: ${study.studyName}\nModality: ${study.modality}\nPatient: ${study.patient.name}\nDate: ${study.date}`], { type: "text/plain" });
    element.href = URL.createObjectURL(file);
    element.download = `${study.studyId.toLowerCase().replace("#", "")}-dicom.txt`;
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
          { title: "Imaging (Radiology)" },
        ]}
        actions={
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate({ to: "/clinical/lab-reports" })}
              className="rounded-sm bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 text-xs font-medium"
            >
              <FileText className="w-3.5 h-3.5 mr-1.5" />
              View Reports
            </Button>
            <Button
              size="sm"
              onClick={() => setIsRequestModalOpen(true)}
              className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
            >
              <Plus className="w-4 h-4 mr-1.5" />
              Request Imaging
            </Button>
          </div>
        }
      />

      {/* Filter and Search Bar matching imaging-radiology.html */}
      <div className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <Input
            placeholder="Search by patient or study..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-8 h-9 text-xs rounded-sm"
          />
        </div>

        {/* Modality Filter Dropdown */}
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Select value={modalityFilter} onValueChange={setModalityFilter}>
            <SelectTrigger className="w-full sm:w-44 h-9 text-xs rounded-sm">
              <SelectValue placeholder="All Modalities" />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              <SelectItem value="all">All Modalities</SelectItem>
              <SelectItem value="X-Ray">X-Ray</SelectItem>
              <SelectItem value="MRI">MRI</SelectItem>
              <SelectItem value="CT Scan">CT Scan</SelectItem>
              <SelectItem value="Ultrasound">Ultrasound</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Imaging Cards Grid */}
      <ImagingGrid
        studies={filteredStudies}
        onViewStudy={handleViewStudy}
      />

      {/* Request Imaging Modal */}
      <RequestImagingModal
        isOpen={isRequestModalOpen}
        onClose={() => setIsRequestModalOpen(false)}
        onRequest={handleRequestStudy}
      />

      {/* View Imaging Modal */}
      <ViewImagingModal
        isOpen={isViewModalOpen}
        study={selectedStudy}
        onClose={() => {
          setIsViewModalOpen(false);
          setSelectedStudy(null);
        }}
        onDownload={handleDownloadFullRes}
      />
    </div>
  );
}

export default ImagingRadiologyPage;
