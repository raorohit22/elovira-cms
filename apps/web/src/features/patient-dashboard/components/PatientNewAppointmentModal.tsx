/**
 * @file PatientNewAppointmentModal.tsx
 * @description New appointment booking dialog synced with backend cln_appointments.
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
import { apiClient } from "@/lib/api-client";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const PatientNewAppointmentModal: React.FC<Props> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [doctor, setDoctor] = useState("prac_dr_smith");
  const [appointmentType, setAppointmentType] = useState("CONSULTATION");
  const [date, setDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [time, setTime] = useState("10:00");
  const [reason, setReason] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const startTime = `${date}T${time}:00.000Z`;
      const res = await apiClient.post<{ appointmentNumber: string; message: string }>(
        "/clinic/patient-portal/appointments",
        {
          practitionerId: doctor,
          appointmentType,
          startTime,
          durationMinutes: 20,
          reason: reason || "Routine Consultation",
        },
      );
      toast.success(res.message || `Appointment ${res.appointmentNumber} booked successfully!`);
      onOpenChange(false);
      onSuccess?.();
    } catch {
      toast.error("Failed to book appointment");
    } finally {
      setIsSubmitting(false);
    }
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
                Patient MRN
              </Label>
              <Input
                value="MRN-2026-0001"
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
                  <SelectItem value="CONSULTATION" className="text-xs">In-Person Consultation</SelectItem>
                  <SelectItem value="FOLLOW_UP" className="text-xs">Online Teleconsultation</SelectItem>
                  <SelectItem value="EMERGENCY" className="text-xs">Priority Check-up</SelectItem>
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
                <SelectItem value="prac_dr_smith" className="text-xs">Dr. Marcus Smith (Cardiology)</SelectItem>
                <SelectItem value="prac_dr_chen" className="text-xs">Dr. Sarah Chen (Internal Medicine)</SelectItem>
                <SelectItem value="prac_dr_patel" className="text-xs">Dr. Rajesh Patel (Pediatrics)</SelectItem>
                <SelectItem value="prac_dr_williams" className="text-xs">Dr. Emily Williams (Dermatology)</SelectItem>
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
              disabled={isSubmitting}
              className="h-8 text-xs rounded-xs bg-primary text-white"
            >
              {isSubmitting ? "Booking..." : "Create Appointment"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
