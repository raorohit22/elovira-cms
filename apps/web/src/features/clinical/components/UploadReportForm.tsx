/**
 * @file UploadReportForm.tsx
 * @description Multipart clinical document upload form backed by RHF, Zod, and live patient/lab queries.
 * @module features/clinical/components/UploadReportForm
 */

import React, { useEffect, useState } from "react";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Upload } from "lucide-react";
import {
  Avatar,
  AvatarFallback,
  Button,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  Textarea,
  Label,
} from "@elovira/ui";
import type { ClinicalPatient, ReportCategory, ReportResult, UploadReportFormData } from "../types/clinical";
import { mergeCurrentOption, useLabTestCategoryOptions } from "@/lib/hooks/use-master-options";
import { ReportFileDropzone } from "./ReportFileDropzone";

export interface LabTestOption {
  id: string;
  code?: string;
  name: string;
}

export interface UploadReportFormProps {
  patients: ClinicalPatient[];
  labTests: LabTestOption[];
  isSubmitting?: boolean;
  onUpload: (formData: UploadReportFormData) => Promise<void> | void;
}

const uploadSchema = z.object({
  patientId: z.string().min(1, "Patient is required"),
  relatedTestId: z.string().optional(),
  category: z.string().min(1, "Report category is required"),
  result: z.enum(["Normal", "Abnormal", "Critical"]),
  remarks: z.string().max(1000).optional(),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

export const UploadReportForm: React.FC<UploadReportFormProps> = ({
  patients,
  labTests,
  isSubmitting = false,
  onUpload,
}) => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const { options: categoryMasterOpts } = useLabTestCategoryOptions();
  const form = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      patientId: patients[0]?.id || "",
      relatedTestId: labTests[0]?.id || "",
      category: "",
      result: "Normal",
      remarks: "",
    },
  });

  useEffect(() => {
    if (!form.getValues("patientId") && patients[0]?.id) {
      form.setValue("patientId", patients[0].id);
    }
    if (!form.getValues("relatedTestId") && labTests[0]?.id) {
      form.setValue("relatedTestId", labTests[0].id);
    }
    if (!form.getValues("category") && categoryMasterOpts[0]?.value) {
      form.setValue("category", categoryMasterOpts[0].value);
    }
  }, [patients, labTests, categoryMasterOpts, form]);

  const applySelectedFile = (file: File | undefined) => {
    if (!file) return;
    if (file.size > 50 * 1024 * 1024) {
      setFileError("File exceeds maximum allowed 50 MB size limit");
      return;
    }
    setFileError(null);
    setSelectedFile(file);
  };

  const handleSubmit = form.handleSubmit(async (values) => {
    if (!selectedFile) {
      setFileError("Please attach a PDF, image, or CSV diagnostic file");
      return;
    }

    await onUpload({
      patientId: values.patientId,
      relatedTestId: values.relatedTestId || "",
      category: values.category as ReportCategory,
      result: values.result as ReportResult,
      fileName: selectedFile.name,
      file: selectedFile,
      remarks: values.remarks?.trim(),
    });

    setSelectedFile(null);
    form.setValue("remarks", "");
  });

  return (
    <div className="bg-white dark:bg-slate-900 rounded-sm border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col h-full">
      <div className="p-4 border-b border-slate-200 dark:border-slate-800">
        <h3 className="font-bold text-slate-900 dark:text-slate-100 text-base">Upload New Report</h3>
      </div>

      <form onSubmit={handleSubmit} className="p-5 space-y-4 flex-1 flex flex-col justify-between">
        <div className="space-y-4">
          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Patient <span className="text-rose-500">*</span>
            </Label>
            <Controller
              control={form.control}
              name="patientId"
              render={({ field }) => (
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                    <SelectValue placeholder="Select Patient" />
                  </SelectTrigger>
                  <SelectContent className="z-[1100]">
                    {patients.map((p) => (
                      <SelectItem key={p.id} value={p.id}>
                        <div className="flex items-center gap-2">
                          <Avatar className="w-5 h-5 rounded-full shrink-0">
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
              )}
            />
            {form.formState.errors.patientId && (
              <p className="text-[11px] text-rose-500 mt-1">{form.formState.errors.patientId.message}</p>
            )}
          </div>

          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Related Lab Test
            </Label>
            <Controller
              control={form.control}
              name="relatedTestId"
              render={({ field }) => (
                <Select value={field.value || ""} onValueChange={field.onChange}>
                  <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                    <SelectValue placeholder="Select Related Test" />
                  </SelectTrigger>
                  <SelectContent className="z-[1100]">
                    {labTests.map((t) => (
                      <SelectItem key={t.id} value={t.id}>
                        {t.code ? `${t.code} - ${t.name}` : t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              )}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Report Category <span className="text-rose-500">*</span>
              </Label>
              <Controller
                control={form.control}
                name="category"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                      <SelectValue placeholder="Category" />
                    </SelectTrigger>
                    <SelectContent className="z-[1100]">
                      {mergeCurrentOption(categoryMasterOpts, field.value).map((opt) => (
                        <SelectItem key={opt.value} value={opt.value}>
                          {opt.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              />
            </div>

            <div>
              <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
                Result Summary <span className="text-rose-500">*</span>
              </Label>
              <Controller
                control={form.control}
                name="result"
                render={({ field }) => (
                  <Select value={field.value} onValueChange={field.onChange}>
                    <SelectTrigger className="w-full h-9 text-sm rounded-sm">
                      <SelectValue placeholder="Result" />
                    </SelectTrigger>
                    <SelectContent className="z-[1100]">
                      <SelectItem value="Normal">Normal</SelectItem>
                      <SelectItem value="Abnormal">Abnormal</SelectItem>
                      <SelectItem value="Critical">Critical</SelectItem>
                    </SelectContent>
                  </Select>
                )}
              />
            </div>
          </div>

          <ReportFileDropzone
            selectedFile={selectedFile}
            isDragging={isDragging}
            error={fileError}
            onDragState={setIsDragging}
            onSelectFile={applySelectedFile}
          />

          <div>
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300 block mb-1">
              Remarks
            </Label>
            <Textarea
              rows={3}
              placeholder="Clinical comments, reference intervals, or laboratory technician observations..."
              {...form.register("remarks")}
              className="rounded-sm text-sm min-h-[80px] resize-y"
            />
          </div>
        </div>

        <Button
          type="submit"
          disabled={isSubmitting}
          className="w-full mt-4 rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          {isSubmitting ? "Encrypting & Uploading..." : "Upload Report"}
        </Button>
      </form>
    </div>
  );
};
