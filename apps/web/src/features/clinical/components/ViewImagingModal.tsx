/**
 * @file ViewImagingModal.tsx
 * @description PACS study viewer & radiologist report signing modal backed by PostgreSQL & encrypted storage.
 * @module features/clinical/components/ViewImagingModal
 */

import React, { useMemo } from "react";
import { Download, FileCheck } from "lucide-react";
import { Badge, Button, Modal, Textarea, toast } from "@elovira/ui";
import { useServerDraft } from "@/hooks/useServerDraft";
import { apiClient } from "@/lib/api-client";
import type { ImagingStudy } from "../types/clinical";
import { DicomCanvasViewer } from "./DicomCanvasViewer";

export interface ExtendedImagingStudy extends ImagingStudy {
  dicomStudyUid?: string | null;
  studyFileId?: string | null;
  report?: { findings?: string; impression?: string } | null;
}

export interface ViewImagingModalProps {
  isOpen: boolean;
  study: ExtendedImagingStudy | null;
  onClose: () => void;
  onDownload?: (study: ExtendedImagingStudy) => void;
  onUpdated?: () => void;
}

export const ViewImagingModal: React.FC<ViewImagingModalProps> = ({
  isOpen,
  study,
  onClose,
  onDownload,
  onUpdated,
}) => {
  const baseReport = useMemo(
    () => ({
      findings: study?.report?.findings || "",
      impression: study?.report?.impression || "",
    }),
    [study],
  );
  const [reportDraft, setReportDraft] = useServerDraft(baseReport, study);
  const { findings, impression } = reportDraft;
  const [saving, setSaving] = React.useState(false);

  if (!study) return null;

  const handleSignReport = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!findings.trim() || !impression.trim()) {
      toast.error("Findings and impression are required to finalize radiology report");
      return;
    }
    setSaving(true);
    try {
      await apiClient.post(`/clinic/radiology/orders/${study.id}/report`, {
        findings: findings.trim(),
        impression: impression.trim(),
      });
      toast.success("Radiology report finalized");
      onUpdated?.();
    } catch {
      toast.error("Failed to save radiology report");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>PACS Study Viewer</span>
          <Badge variant="outline" className="text-primary border-primary/40 font-mono text-xs">
            {study.studyId}
          </Badge>
        </div>
      }
      className="sm:max-w-2xl max-h-[90vh] overflow-y-auto"
    >
      <div className="space-y-4">
        <DicomCanvasViewer
          orderId={study.id}
          modality={study.modality}
          studyName={study.studyName}
          hasUploadedStudy={Boolean(study.studyFileId)}
          onUploaded={() => onUpdated?.()}
        />

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs bg-slate-50 dark:bg-slate-900/50 p-3 rounded-sm border border-slate-200 dark:border-slate-800">
          <div><span className="text-slate-400 block">Patient</span><strong>{study.patient.name}</strong></div>
          <div><span className="text-slate-400 block">Modality</span><strong>{study.modality}</strong></div>
          <div><span className="text-slate-400 block">Referred By</span><strong>{study.referredBy}</strong></div>
          <div><span className="text-slate-400 block">DICOM Study UID</span><span className="font-mono text-[10px] break-all">{study.dicomStudyUid || "Pending Capture"}</span></div>
        </div>

        <form onSubmit={handleSignReport} className="space-y-3 border-t border-slate-200 dark:border-slate-800 pt-3">
          <h6 className="text-xs font-bold text-slate-900 dark:text-white">Radiologist Interpretation</h6>
          <Textarea
            rows={2}
            value={findings}
            onChange={(e) => setReportDraft((p) => ({ ...p, findings: e.target.value }))}
            placeholder="Objective imaging findings..."
            className="min-h-0 rounded-sm text-xs"
          />
          <Textarea
            rows={2}
            value={impression}
            onChange={(e) => setReportDraft((p) => ({ ...p, impression: e.target.value }))}
            placeholder="Clinical impression..."
            className="min-h-0 rounded-sm text-xs"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            {study.studyFileId && onDownload ? (
              <Button type="button" size="sm" variant="outline" onClick={() => onDownload(study)} className="text-xs gap-1.5">
                <Download className="w-3.5 h-3.5" /> Download Study File
              </Button>
            ) : <div />}
            <Button type="submit" size="sm" disabled={saving} className="bg-primary text-white text-xs gap-1.5">
              <FileCheck className="w-3.5 h-3.5" /> {saving ? "Saving..." : "Sign & Finalize Report"}
            </Button>
          </div>
        </form>
      </div>
    </Modal>
  );
};
