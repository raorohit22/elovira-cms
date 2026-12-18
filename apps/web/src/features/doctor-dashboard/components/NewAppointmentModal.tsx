/**
 * @file NewAppointmentModal.tsx
 * @description Dialog sheet for creating a new patient appointment matching doctor-dashboard.html lines 1148-1200.
 *
 * Implements:
 * - Appointment ID generation.
 * - Patient selector.
 * - Department, date, time, and consultation mode inputs.
 * - Confirmation feedback via Sonner toast.
 *
 * @module features/doctor-dashboard/components/NewAppointmentModal
 */

import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  Button,
  Input,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  toast,
  Label,
} from "@elovira/ui";

interface NewAppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [appointmentId] = useState(() => "AP" + Math.floor(100000 + Math.random() * 900000));
  const [patientName, setPatientName] = useState("");
  const [department, setDepartment] = useState("Cardiology");
  const [consultationType, setConsultationType] = useState("Online Consultation");
  const [date, setDate] = useState("2025-04-15");
  const [time, setTime] = useState("10:00 AM");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!patientName.trim()) {
      toast.error("Please enter a patient name");
      return;
    }
    toast.success(`Appointment ${appointmentId} created for ${patientName}`);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md rounded-xs p-5">
        <DialogHeader>
          <DialogTitle className="text-base font-bold text-slate-900 dark:text-slate-100">
            New Appointment
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-3.5 mt-2 text-xs">
          <div>
            <Label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Appointment ID
            </Label>
            <Input
              value={appointmentId}
              readOnly
              className="h-8 text-xs bg-slate-50 dark:bg-slate-800 rounded-xs"
            />
          </div>

          <div>
            <Label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Patient Name <span className="text-danger">*</span>
            </Label>
            <Input
              placeholder="e.g. Alberto Ripley"
              value={patientName}
              onChange={(e) => setPatientName(e.target.value)}
              className="h-8 text-xs rounded-xs"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </Label>
              <Select value={department} onValueChange={setDepartment}>
                <SelectTrigger className="w-full h-8 text-xs rounded-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Cardiology">Cardiology</SelectItem>
                  <SelectItem value="Neurology">Neurology</SelectItem>
                  <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                  <SelectItem value="Dental">Dental</SelectItem>
                  <SelectItem value="General Medicine">General Medicine</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Consultation Type
              </Label>
              <Select value={consultationType} onValueChange={setConsultationType}>
                <SelectTrigger className="w-full h-8 text-xs rounded-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Online Consultation">Online Consultation</SelectItem>
                  <SelectItem value="In-Person">In-Person</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <Label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Date
              </Label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-8 text-xs rounded-xs"
              />
            </div>
            <div>
              <Label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Time
              </Label>
              <Input
                type="text"
                value={time}
                onChange={(e) => setTime(e.target.value)}
                placeholder="10:00 AM"
                className="h-8 text-xs rounded-xs"
              />
            </div>
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2">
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
              className="h-8 text-xs rounded-xs bg-primary hover:bg-primary/95 text-white"
            >
              Create Appointment
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};
