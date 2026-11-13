/**
 * @file ReceptionistNewAppointmentForm.tsx
 * @description Create new appointment form matching receptionist-new-appointment.html.
 *
 * @module features/receptionist-portal/appointments/components/ReceptionistNewAppointmentForm
 */

import React, { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { toast } from "sonner";

export const ReceptionistNewAppointmentForm: React.FC = () => {
  const navigate = useNavigate();
  const [patient, setPatient] = useState("Alberto Ripley");
  const [department, setDepartment] = useState("Cardiology");
  const [doctor, setDoctor] = useState("Dr. Mick Thompson");
  const [type, setType] = useState("In Person");
  const [date, setDate] = useState("2026-11-06");
  const [time, setTime] = useState("09:30 AM");
  const [notes, setNotes] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    toast.success(`Appointment scheduled successfully for ${patient}!`);
    navigate({ to: "/receptionist-appointments" });
  };

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center gap-2">
          <Button
            asChild
            variant="ghost"
            size="icon-xs"
            className="h-8 w-8 text-muted-foreground hover:text-foreground"
          >
            <Link to="/receptionist-appointments">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-lg font-bold text-foreground">New Appointment</h1>
            <p className="text-xs text-muted-foreground">
              Book a clinic consultation slot for an admitted or walk-in patient
            </p>
          </div>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-xs rounded-xs">
        <CardContent className="p-6">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Appointment ID
                </label>
                <Input
                  value="AP234354"
                  disabled
                  className="h-8 text-xs rounded-xs bg-slate-50 dark:bg-slate-900"
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Patient <span className="text-destructive">*</span>
                </label>
                <Select value={patient} onValueChange={setPatient}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Alberto Ripley">Alberto Ripley</SelectItem>
                    <SelectItem value="Susan Babin">Susan Babin</SelectItem>
                    <SelectItem value="Carol Lam">Carol Lam</SelectItem>
                    <SelectItem value="Ezra Belcher">Ezra Belcher</SelectItem>
                    <SelectItem value="Bernard Griffith">Bernard Griffith</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Department <span className="text-destructive">*</span>
                </label>
                <Select value={department} onValueChange={setDepartment}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="General Medicine">General Medicine</SelectItem>
                    <SelectItem value="Pediatrics">Pediatrics</SelectItem>
                    <SelectItem value="Cardiology">Cardiology</SelectItem>
                    <SelectItem value="Orthopedics">Orthopedics</SelectItem>
                    <SelectItem value="Neurology">Neurology</SelectItem>
                    <SelectItem value="Dermatology">Dermatology</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Doctor <span className="text-destructive">*</span>
                </label>
                <Select value={doctor} onValueChange={setDoctor}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Dr. Mick Thompson">Dr. Mick Thompson</SelectItem>
                    <SelectItem value="Dr. Sarah Johnson">Dr. Sarah Johnson</SelectItem>
                    <SelectItem value="Dr. Emily Carter">Dr. Emily Carter</SelectItem>
                    <SelectItem value="Dr. David Lee">Dr. David Lee</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Appointment Mode
                </label>
                <Select value={type} onValueChange={setType}>
                  <SelectTrigger className="h-8 text-xs rounded-xs">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="In Person">In Person</SelectItem>
                    <SelectItem value="Online">Online Video</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Date <span className="text-destructive">*</span>
                </label>
                <Input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
              <div>
                <label className="text-xs font-semibold text-foreground mb-1 block">
                  Time Slot <span className="text-destructive">*</span>
                </label>
                <Input
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  placeholder="e.g. 10:30 AM"
                  className="h-8 text-xs rounded-xs"
                  required
                />
              </div>
            </div>

            <div>
              <label className="text-xs font-semibold text-foreground mb-1 block">
                Appointment Notes / Symptoms
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Enter visit purpose, symptoms, or referral notes"
                rows={3}
                className="w-full text-xs rounded-xs border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-2 text-foreground focus:outline-none focus:ring-1 focus:ring-primary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-100 dark:border-slate-800">
              <Button
                asChild
                variant="outline"
                size="sm"
                className="h-8 text-xs rounded-xs"
              >
                <Link to="/receptionist-appointments">Cancel</Link>
              </Button>
              <Button
                type="submit"
                size="sm"
                className="h-8 text-xs rounded-xs bg-primary text-white hover:bg-primary/95"
              >
                Save Appointment
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};
