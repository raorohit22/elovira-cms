/**
 * @file ApplyLeaveModal.tsx
 * @description Modal dialog for submitting a doctor leave application.
 *
 * @module features/doctor-portal/leaves/components/ApplyLeaveModal
 */

import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { useApplyDoctorLeave } from "@/lib/hooks/use-doctor-portal";

interface ApplyLeaveModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ApplyLeaveModal: React.FC<ApplyLeaveModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [leaveType, setLeaveType] = useState("Medical Leave");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [daysCount, setDaysCount] = useState(1);
  const [reason, setReason] = useState("");

  const applyMutation = useApplyDoctorLeave();

  const handleAddLeave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!from || !to) {
      toast.error("Please enter both start and end dates");
      return;
    }

    applyMutation.mutate(
      {
        leaveType,
        from,
        to,
        days: Number(daysCount) || 1,
        reason: reason || "Personal reasons",
      },
      {
        onSuccess: () => {
          toast.success("Leave request submitted for clinic administrator approval");
          onOpenChange(false);
          setReason("");
          setFrom("");
          setTo("");
        },
        onError: () => {
          toast.error("Failed to submit leave application");
        },
      }
    );
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xs p-6">
        <DialogHeader className="border-b pb-3 mb-3">
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
            Apply For Leave
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleAddLeave} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Leave Type
            </label>
            <select
              value={leaveType}
              onChange={(e) => setLeaveType(e.target.value)}
              className="w-full h-8 border rounded-xs px-2.5 bg-white dark:bg-slate-900 text-xs"
            >
              <option value="Medical Leave">Medical Leave</option>
              <option value="Casual Leave">Casual Leave</option>
              <option value="Annual Leave">Annual Leave</option>
              <option value="Emergency Leave">Emergency Leave</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                From Date
              </label>
              <Input
                type="date"
                value={from}
                onChange={(e) => setFrom(e.target.value)}
                className="h-8 text-xs rounded-xs"
                required
              />
            </div>
            <div>
              <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
                To Date
              </label>
              <Input
                type="date"
                value={to}
                onChange={(e) => setTo(e.target.value)}
                className="h-8 text-xs rounded-xs"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Number of Days
            </label>
            <Input
              type="number"
              min={1}
              max={30}
              value={daysCount}
              onChange={(e) => setDaysCount(Number(e.target.value))}
              className="h-8 text-xs rounded-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 dark:text-slate-300 font-medium mb-1">
              Reason for Absence
            </label>
            <textarea
              rows={3}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Provide clinical handoff or absence rationale..."
              className="w-full border rounded-xs p-2 bg-transparent text-xs"
              required
            />
          </div>

          <DialogFooter className="pt-2 border-t flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => onOpenChange(false)}
              className="h-8 text-xs rounded-xs"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={applyMutation.isPending}
              size="sm"
              className="h-8 text-xs font-semibold rounded-xs bg-primary text-white"
            >
              {applyMutation.isPending ? "Submitting..." : "Submit Application"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
