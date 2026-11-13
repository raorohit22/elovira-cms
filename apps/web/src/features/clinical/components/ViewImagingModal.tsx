/**
 * @file ViewImagingModal.tsx
 * @description Modal dialog for inspecting radiology studies and radiograph previews.
 * Replaces the original drawer (#view_imaging) with a standardized enterprise centered Modal.
 *
 * @module features/clinical/components/ViewImagingModal
 */

import React from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Download } from "lucide-react";
import type { ImagingStudy } from "../types/clinical";

export interface ViewImagingModalProps {
  isOpen: boolean;
  study: ImagingStudy | null;
  onClose: () => void;
  onDownload?: (study: ImagingStudy) => void;
}

export const ViewImagingModal: React.FC<ViewImagingModalProps> = ({
  isOpen,
  study,
  onClose,
  onDownload,
}) => {
  if (!study) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Study Details</span>
          <Badge variant="outline" className="text-primary border-primary/40 font-mono text-xs rounded-sm">
            {study.studyId}
          </Badge>
        </div>
      }
      className="sm:max-w-md"
      bodyClassName="p-5"
    >
      <div className="space-y-4 pb-1">
        {/* Radiograph / Imaging Preview Banner */}
        <div className="w-full h-48 rounded-sm overflow-hidden border border-slate-200 dark:border-slate-800 bg-slate-900 flex items-center justify-center relative">
          {study.imageThumbnail ? (
            <img
              src={study.imageThumbnail}
              alt={study.studyName}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-slate-400 text-xs">No preview image available</div>
          )}
          <Badge
            variant="outline"
            className="absolute top-2 right-2 bg-black/60 text-white border-white/20 text-xs rounded-sm backdrop-blur-xs"
          >
            {study.modality}
          </Badge>
        </div>

        {/* Study Information Details */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Study</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{study.studyName}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Modality</span>
            <Badge
              variant="outline"
              className="border-primary/40 text-primary bg-primary/5 text-xs font-medium rounded-sm"
            >
              {study.modality}
            </Badge>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Referred By</span>
            <span className="text-slate-800 dark:text-slate-200">{study.referredBy}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Date</span>
            <span className="text-slate-800 dark:text-slate-200">{study.date}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Status</span>
            <Badge
              variant="outline"
              className={`text-xs font-medium rounded-sm ${
                study.status === "Reported"
                  ? "border-emerald-300 dark:border-emerald-800 text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40"
                  : study.status === "Pending Review"
                  ? "border-amber-300 dark:border-amber-800 text-amber-700 dark:text-amber-400 bg-amber-50 dark:bg-amber-950/40"
                  : "border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 bg-slate-100 dark:bg-slate-800"
              }`}
            >
              {study.status}
            </Badge>
          </div>

          <div className="flex justify-between items-center text-sm pt-1 border-t border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 font-medium">Patient</span>
            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6 rounded-full shrink-0">
                <AvatarImage src={study.patient.avatar} alt={study.patient.name} />
                <AvatarFallback className="text-[10px]">
                  {study.patient.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-slate-900 dark:text-slate-100">{study.patient.name}</span>
            </div>
          </div>

          {study.indication && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300 block mb-0.5">Indication:</span>
              {study.indication}
            </div>
          )}
        </div>

        {/* Download Action */}
        <Button
          onClick={() => onDownload?.(study)}
          className="w-full rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Download className="w-3.5 h-3.5" />
          Download Full Resolution
        </Button>
      </div>
    </Modal>
  );
};
