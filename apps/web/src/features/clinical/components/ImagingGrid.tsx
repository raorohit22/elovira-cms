/**
 * @file ImagingGrid.tsx
 * @description Card grid view displaying radiology and imaging studies matching imaging-radiology.html.
 *
 * Implements:
 * - High-resolution radiograph thumbnail with status badge overlay
 * - Modality classification badge (X-Ray, MRI, CT Scan, Ultrasound)
 * - Patient and date metadata icons
 * - View Study action modal trigger
 *
 * @module features/clinical/components/ImagingGrid
 */

import React from "react";
import { Badge, Button } from "@elovira/ui";
import { User, Calendar, Eye } from "lucide-react";
import type { ImagingStudy } from "../types/clinical";
import {
  formatMachineLabel,
  formatStatusText,
} from "@/lib/display-labels";

export interface ImagingGridProps {
  studies: ImagingStudy[];
  onViewStudy: (study: ImagingStudy) => void;
}

export const ImagingGrid: React.FC<ImagingGridProps> = ({
  studies,
  onViewStudy,
}) => {
  if (studies.length === 0) {
    return (
      <div className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 p-12 text-center">
        <p className="text-slate-500 text-sm">No imaging studies match your search criteria.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {studies.map((study) => (
        <div
          key={study.id}
          className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden flex flex-col hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200"
        >
          {/* Card Image Banner */}
          <div className="relative h-[150px] bg-slate-100 dark:bg-slate-800 overflow-hidden">
            <img
              src={study.imageThumbnail}
              alt={study.studyName}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 right-2">
              <Badge
                variant="outline"
                className={`text-[11px] font-medium px-2 py-0.5 rounded-sm shadow-xs ${
                  study.status === "Reported"
                    ? "bg-emerald-500 text-white border-transparent"
                    : study.status === "Pending Review"
                    ? "bg-amber-500 text-white border-transparent"
                    : "bg-slate-600 text-white border-transparent"
                }`}
              >
                {formatStatusText(study.status)}
              </Badge>
            </div>
          </div>

          {/* Card Content */}
          <div className="p-4 flex-1 flex flex-col justify-between">
            <div>
              {/* Modality Badge */}
              <Badge
                variant="outline"
                className="mb-2 text-[11px] font-medium border-primary/40 text-primary bg-primary/5 rounded-sm"
              >
                {formatMachineLabel(study.modality)}
              </Badge>

              <h4 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-2 truncate" title={study.studyName}>
                {study.studyName}
              </h4>

              <div className="space-y-1 text-xs text-slate-600 dark:text-slate-400 mb-4">
                <div className="flex items-center gap-1.5 truncate">
                  <User className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{study.patient.name}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                  <span>{study.date}</span>
                </div>
              </div>
            </div>

            <Button
              variant="outline"
              size="sm"
              onClick={() => onViewStudy(study)}
              className="w-full rounded-sm text-xs font-medium border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center gap-1.5"
            >
              <Eye className="w-3.5 h-3.5" />
              View Study
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
};
