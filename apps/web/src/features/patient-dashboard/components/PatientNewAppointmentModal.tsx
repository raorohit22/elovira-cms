/**
 * @file PatientNewAppointmentModal.tsx
 * @description New appointment booking dialog matching patient-dashboard.html lines 1250-1760.
 *
 * @module features/patient-dashboard/components/PatientNewAppointmentModal
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PatientNewAppointmentModal: React.FC<Props> = ({
  open,
  onOpenChange,
}) => {
  const [appointmentId] = useState("AP" + Math.floor(100000 + Math.random() * 900000));
  const [doctor, setDoctor] = useState("doc-1");
  const [appointmentType, setAppointmentType] = useState("Online");
  const [date, setDate] = useState("2025-05-28");
  const [time, setTime] = useState("10:00");
  const [reason, setReason] = useState("");
  const [status, setStatus] = useState("Scheduled");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Appointment ${appointmentId} booked successfully!`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg rounded-xs p-6">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
            Book New Appointment
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-700 dark:text-slate-300">
                Appointment ID
              </Label>
              <Input
                value={appointmentId}
                readOnly
                className="h-8 text-xs bg-slate-50 dark:bg-slate-800 rounded-xs mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-700 dark:text-slate-300">
                Appointment Type <span className="text-danger">*</span>
              </Label>
              <Select value={appointmentType} onValueChange={setAppointmentType}>
                <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="rounded-xs">
                  <SelectItem value="Online" className="text-xs">Online</SelectItem>
                  <SelectItem value="In-Person" className="text-xs">In-Person</SelectItem>
                  <SelectItem value="Member" className="text-xs">Member Follow-up</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div>
            <Label className="text-xs text-slate-700 dark:text-slate-300">
              Select Doctor <span className="text-danger">*</span>
            </Label>
            <Select value={doctor} onValueChange={setDoctor}>
              <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="doc-1" className="text-xs">Dr. Mick Thompson (Cardiology)</SelectItem>
                <SelectItem value="doc-2" className="text-xs">Dr. Sarah Johnson (Orthopedic)</SelectItem>
                <SelectItem value="doc-3" className="text-xs">Dr. Emily Carter (Pediatrics)</SelectItem>
                <SelectItem value="doc-4" className="text-xs">Dr. David Lee (Gynecology)</SelectItem>
                <SelectItem value="doc-5" className="text-xs">Dr. Anna Kim (Psychiatry)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="text-xs text-slate-700 dark:text-slate-300">
                Date <span className="text-danger">*</span>
              </Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
                className="h-8 text-xs rounded-xs mt-1"
              />
            </div>
            <div>
              <Label className="text-xs text-slate-700 dark:text-slate-300">
                Time <span className="text-danger">*</span>
              </Label>
              <Input
                type="time"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                required
                className="h-8 text-xs rounded-xs mt-1"
              />
            </div>
          </div>

          <div>
            <Label className="text-xs text-slate-700 dark:text-slate-300">
              Appointment Reason
            </Label>
            <Textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Describe symptoms or reasons for visit..."
              rows={3}
              className="text-xs rounded-xs mt-1 resize-none"
            />
          </div>

          <div>
            <Label className="text-xs text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-8 text-xs rounded-xs mt-1">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="rounded-xs">
                <SelectItem value="Scheduled" className="text-xs">Scheduled</SelectItem>
                <SelectItem value="Checked in" className="text-xs">Checked in</SelectItem>
                <SelectItem value="Checked Out" className="text-xs">Checked Out</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <DialogFooter className="flex justify-end gap-2 pt-2">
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
              size="sm"
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              Create Appointment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
