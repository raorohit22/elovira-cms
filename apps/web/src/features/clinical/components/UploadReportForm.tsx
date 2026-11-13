/**
 * @file UploadReportForm.tsx
 * @description Upload form component for submitting laboratory reports matching upload-reports.html.
 *
 * Implements:
 * - Patient selection with avatars
 * - Related test linking
 * - Categorization and result summary
 * - Interactive drag-and-drop file dropzone
 * - Remarks input and form validation
 *
 * @module features/clinical/components/UploadReportForm
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { CloudUpload, Upload, FileCheck } from "lucide-react";
import { CLINICAL_PATIENTS, INITIAL_LAB_TESTS } from "../data/mock-clinical";
import type { ReportCategory, ReportResult, UploadReportFormData } from "../types/clinical";

export interface UploadReportFormProps {
  onUpload: (formData: UploadReportFormData) => void;
}

export const UploadReportForm: React.FC<UploadReportFormProps> = ({ onUpload }) => {
  const [patientId, setPatientId] = useState(CLINICAL_PATIENTS[0]?.id || "");
  const [relatedTestId, setRelatedTestId] = useState(INITIAL_LAB_TESTS[0]?.id || "");
  const [category, setCategory] = useState<ReportCategory>("Pathology");
  const [result, setResult] = useState<ReportResult>("Normal");
  const [selectedFileName, setSelectedFileName] = useState("");
  const [remarks, setRemarks] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setSelectedFileName(e.target.files[0].name);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      setSelectedFileName(e.dataTransfer.files[0].name);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientId) return;

    onUpload({
      patientId,
      relatedTestId,
      category,
      result,
      fileName: selectedFileName || "clinical-report.pdf",
      remarks: remarks.trim(),
    });

    setSelectedFileName("");
    setRemarks("");
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Upload New Report</h3>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-4">
          {/* Patient */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Patient <span className="text-rose-500">*</span>
            </label>
            <Select value={patientId} onValueChange={setPatientId}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Patient" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {CLINICAL_PATIENTS.map((p) => (
                  <SelectItem key={p.id} value={p.id}>
                    <div className="flex items-center gap-2">
                      <Avatar className="w-5 h-5 rounded-full shrink-0">
                        <AvatarImage src={p.avatar} alt={p.name} />
                        <AvatarFallback className="text-[10px]">
                          {p.name.slice(0, 2).toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span>{p.name}</span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Related Lab Test */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Related Lab Test <span className="text-rose-500">*</span>
            </label>
            <Select value={relatedTestId} onValueChange={setRelatedTestId}>
              <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                <SelectValue placeholder="Select Related Test" />
              </SelectTrigger>
              <SelectContent className="z-[1100]">
                {INITIAL_LAB_TESTS.map((t) => (
                  <SelectItem key={t.id} value={t.id}>
                    {t.testId} - {t.testName}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* Category & Result Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Report Category <span className="text-rose-500">*</span>
              </label>
              <Select value={category} onValueChange={(val) => setCategory(val as ReportCategory)}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Category" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Pathology">Pathology</SelectItem>
                  <SelectItem value="Radiology">Radiology</SelectItem>
                  <SelectItem value="Cardiology">Cardiology</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Result Summary <span className="text-rose-500">*</span>
              </label>
              <Select value={result} onValueChange={(val) => setResult(val as ReportResult)}>
                <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                  <SelectValue placeholder="Result" />
                </SelectTrigger>
                <SelectContent className="z-[1100]">
                  <SelectItem value="Normal">Normal</SelectItem>
                  <SelectItem value="Abnormal">Abnormal</SelectItem>
                  <SelectItem value="Critical">Critical</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Drag & Drop Upload Dropzone */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Upload File <span className="text-rose-500">*</span>
            </label>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-sm text-center p-5 transition-colors cursor-pointer ${
                isDragging
                  ? "border-primary bg-primary/5"
                  : "border-slate-200 dark:border-slate-800 hover:border-primary/50 bg-slate-50/50 dark:bg-slate-900/50"
              }`}
            >
              {selectedFileName ? (
                <div className="flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
                    <FileCheck className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5 truncate max-w-[200px]">
                    {selectedFileName}
                  </p>
                  <p className="text-[11px] text-slate-500 mb-2">File selected and ready to upload</p>
                  <label className="text-xs text-primary font-medium hover:underline cursor-pointer">
                    Change File
                    <input type="file" onChange={handleFileChange} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                  </label>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
                    <CloudUpload className="w-5 h-5" />
                  </div>
                  <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
                    Drag & drop your file here
                  </p>
                  <p className="text-[11px] text-slate-500 mb-2.5">Supports PDF, JPG, PNG up to 10 MB</p>
                  <label className="inline-flex items-center px-3 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-xs cursor-pointer">
                    Browse File
                    <input type="file" onChange={handleFileChange} className="hidden" accept=".pdf,.jpg,.jpeg,.png" />
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Remarks */}
          <div>
            <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Remarks
            </label>
            <textarea
              rows={3}
              placeholder="Clinical comments, reference intervals, or laboratory technician observations..."
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full rounded-sm border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-2 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary min-h-[80px] resize-y"
            />
          </div>
        </div>

        <Button
          type="submit"
          className="w-full mt-4 rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Report
        </Button>
      </form>
    </div>
  );
};
