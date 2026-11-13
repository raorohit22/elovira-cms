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
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

interface NewAppointmentModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const NewAppointmentModal: React.FC<NewAppointmentModalProps> = ({
  open,
  onOpenChange,
}) => {
  const [appointmentId] = useState("AP" + Math.floor(100000 + Math.random() * 900000));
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
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Appointment ID
            </label>
            <Input
              value={appointmentId}
              readOnly
              className="h-8 text-xs bg-slate-50 dark:bg-slate-800 rounded-xs"
            />
          </div>

          <div>
            <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
              Patient Name <span className="text-danger">*</span>
            </label>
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
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-slate-800 dark:text-slate-200"
              >
                <option value="Cardiology">Cardiology</option>
                <option value="Neurology">Neurology</option>
                <option value="Orthopedics">Orthopedics</option>
                <option value="Dental">Dental</option>
                <option value="General Medicine">General Medicine</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Consultation Type
              </label>
              <select
                value={consultationType}
                onChange={(e) => setConsultationType(e.target.value)}
                className="w-full h-8 text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-2 text-slate-800 dark:text-slate-200"
              >
                <option value="Online Consultation">Online Consultation</option>
                <option value="In-Person">In-Person</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Date
              </label>
              <Input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="h-8 text-xs rounded-xs"
              />
            </div>
            <div>
              <label className="block font-medium text-slate-700 dark:text-slate-300 mb-1">
                Time
              </label>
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
