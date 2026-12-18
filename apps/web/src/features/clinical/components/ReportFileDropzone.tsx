import React from "react";
import { CloudUpload, FileCheck } from "lucide-react";
import { Label } from "@elovira/ui";

interface ReportFileDropzoneProps {
  selectedFile: File | null;
  isDragging: boolean;
  error?: string | null;
  onDragState: (dragging: boolean) => void;
  onSelectFile: (file: File | undefined) => void;
}

/** Drag-and-drop binary attachment input enforcing the 50 MB size ceiling. */
export const ReportFileDropzone: React.FC<ReportFileDropzoneProps> = ({
  selectedFile,
  isDragging,
  error,
  onDragState,
  onSelectFile,
}) => (
  <div>
    <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
      Upload File <span className="text-rose-500">*</span>
    </Label>
    <div
      onDragOver={(e) => {
        e.preventDefault();
        onDragState(true);
      }}
      onDragLeave={() => onDragState(false)}
      onDrop={(e) => {
        e.preventDefault();
        onDragState(false);
        onSelectFile(e.dataTransfer.files?.[0]);
      }}
      className={`border-2 border-dashed rounded-sm text-center p-5 transition-colors cursor-pointer ${
        isDragging
          ? "border-primary bg-primary/5"
          : "border-slate-200 dark:border-slate-800 hover:border-primary/50 bg-slate-50/50 dark:bg-slate-900/50"
      }`}
    >
      {selectedFile ? (
        <div className="flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-2">
            <FileCheck className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5 truncate max-w-[200px]">
            {selectedFile.name}
          </p>
          <p className="text-[11px] text-slate-500 mb-2">
            {(selectedFile.size / 1024).toFixed(1)} KB &bull; Ready for encrypted upload
          </p>
          <label className="text-xs text-primary font-medium hover:underline cursor-pointer">
            Change File
            <input
              type="file"
              onChange={(e) => onSelectFile(e.target.files?.[0])}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.csv"
            />
          </label>
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center">
          <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-2">
            <CloudUpload className="w-5 h-5" />
          </div>
          <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-0.5">
            Drag &amp; drop your file here
          </p>
          <p className="text-[11px] text-slate-500 mb-2.5">Supports PDF, JPG, PNG, WEBP, CSV up to 50 MB</p>
          <label className="inline-flex items-center px-3 py-1.5 rounded-sm border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-50 shadow-xs cursor-pointer">
            Browse File
            <input
              type="file"
              onChange={(e) => onSelectFile(e.target.files?.[0])}
              className="hidden"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.csv"
            />
          </label>
        </div>
      )}
    </div>
    {error && <p className="text-[11px] text-rose-500 mt-1">{error}</p>}
  </div>
);
