/**
 * @file ViewLabTestModal.tsx
 * @description Modal dialog for inspecting lab test specifications and updating status.
 * Replaces the original drawer (#view_lab_test) with a standardized enterprise centered Modal.
 *
 * @module features/clinical/components/ViewLabTestModal
 */

import React from "react";
import { useNavigate } from "@tanstack/react-router";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Upload } from "lucide-react";
import type { LabTest, LabTestStatus } from "../types/clinical";

export interface ViewLabTestModalProps {
  isOpen: boolean;
  labTest: LabTest | null;
  onClose: () => void;
  onStatusChange?: (testId: string, newStatus: LabTestStatus) => void;
}

export const ViewLabTestModal: React.FC<ViewLabTestModalProps> = ({
  isOpen,
  labTest,
  onClose,
  onStatusChange,
}) => {
  const navigate = useNavigate();

  if (!labTest) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={
        <div className="flex items-center gap-2">
          <span>Lab Test Details</span>
          <Badge variant="outline" className="text-primary border-primary/40 font-mono text-xs rounded-sm">
            {labTest.testId}
          </Badge>
        </div>
      }
      className="sm:max-w-md"
      bodyClassName="p-5"
    >
      <div className="space-y-4 pb-1">
        {/* Test Information Section */}
        <div className="rounded-sm border border-slate-200 dark:border-slate-800 p-4 space-y-3 bg-slate-50/50 dark:bg-slate-900/50">
          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Test Name</span>
            <span className="font-semibold text-slate-900 dark:text-slate-100">{labTest.testName}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Referred By</span>
            <span className="text-slate-800 dark:text-slate-200">{labTest.referredBy}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Date Ordered</span>
            <span className="text-slate-800 dark:text-slate-200">{labTest.date}</span>
          </div>

          <div className="flex justify-between items-center text-sm">
            <span className="text-slate-500 font-medium">Priority</span>
            <Badge
              variant="outline"
              className={
                labTest.priority === "Urgent"
                  ? "border-rose-300 dark:border-rose-800 text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 text-xs font-medium rounded-sm"
                  : "border-sky-300 dark:border-sky-800 text-sky-700 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/40 text-xs font-medium rounded-sm"
              }
            >
              {labTest.priority}
            </Badge>
          </div>

          <div className="flex justify-between items-center text-sm pt-1 border-t border-slate-200 dark:border-slate-800">
            <span className="text-slate-500 font-medium">Patient</span>
            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6 rounded-full shrink-0">
                <AvatarImage src={labTest.patient.avatar} alt={labTest.patient.name} />
                <AvatarFallback className="text-[10px]">
                  {labTest.patient.name.slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="font-medium text-slate-900 dark:text-slate-100">{labTest.patient.name}</span>
            </div>
          </div>

          {labTest.clinicalNotes && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400">
              <span className="font-medium text-slate-700 dark:text-slate-300 block mb-0.5">Notes:</span>
              {labTest.clinicalNotes}
            </div>
          )}
        </div>

        {/* Status Modification */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-slate-700 dark:text-slate-300 block">
            Update Test Status
          </label>
          <Select
            value={labTest.status}
            onValueChange={(val) => onStatusChange?.(labTest.id, val as LabTestStatus)}
          >
            <SelectTrigger className="w-full h-9 text-sm rounded-sm">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="z-[1100]">
              <SelectItem value="Pending Collection">Pending Collection</SelectItem>
              <SelectItem value="Sample Collected">Sample Collected</SelectItem>
              <SelectItem value="In Progress">In Progress</SelectItem>
              <SelectItem value="Completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Action Button */}
        <Button
          onClick={() => {
            onClose();
            navigate({ to: "/clinical/upload-reports" });
          }}
          className="w-full rounded-sm bg-primary hover:bg-primary-hover text-white text-xs font-medium flex items-center justify-center gap-1.5"
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Result
        </Button>
      </div>
    </Modal>
  );
};
