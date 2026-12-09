/**
 * @file AppointmentReportFilterCard.tsx
 * @description Interactive filter card for Appointment Report matching lines 1350-1443 in appointment-report.html.
 *
 * Implements:
 * - 6 Filter fields: Date Range, Patient, Location, Practitioner, Designation, Status
 * - "Run Report" primary trigger button and "Reset" filter action
 * - Standardized design tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 * - Select dropdowns anchored with side="bottom" sideOffset={4}
 *
 * @module features/administration/reports/components/AppointmentReportFilterCard
 */

import React, { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Calendar, Play, RotateCcw } from "lucide-react";
import {
  Button,
  Input,
  Label,
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@elovira/ui";
import { apiClient } from "@/lib/api-client";
import { usePatients } from "@/lib/hooks/use-patients";
import { useDoctors } from "@/lib/hooks/use-doctors";
import { useClinicBranches } from "@/lib/hooks/use-geographic";
import type { AppointmentReportFilter } from "../types/appointment-report";

const APPOINTMENT_STATUS_OPTIONS = [
  "All",
  "Schedule",
  "Checked In",
  "Checked Out",
  "Confirmed",
  "Cancelled",
];

export interface AppointmentReportFilterCardProps {
  onApplyFilter: (filters: AppointmentReportFilter) => void;
  onReset: () => void;
}

export const AppointmentReportFilterCard: React.FC<AppointmentReportFilterCardProps> = ({
  onApplyFilter,
  onReset,
}) => {
  const { data: patients = [] } = usePatients(1, 100);
  const { data: doctors = [] } = useDoctors(1, 100);
  const { data: branches = [] } = useClinicBranches();
  const { data: specializations = [] } = useQuery<Array<{ name?: string }>>({
    queryKey: ["clinic-specializations"],
    queryFn: () => apiClient.get<Array<{ name?: string }>>("/clinic/specializations"),
  });

  const patientOptions = useMemo(
    () => ["All", ...Array.from(new Set(patients.map((p) => `${p.firstName} ${p.lastName}`.trim()).filter(Boolean)))],
    [patients],
  );
  const locationOptions = useMemo(
    () => ["All", ...Array.from(new Set(branches.map((b) => b.name).filter(Boolean)))],
    [branches],
  );
  const practitionerOptions = useMemo(
    () => ["All", ...Array.from(new Set(doctors.map((d) => `Dr. ${d.firstName} ${d.lastName}`.trim()).filter(Boolean)))],
    [doctors],
  );
  const designationOptions = useMemo(
    () => [
      "All",
      ...Array.from(
        new Set([
          ...specializations.map((s) => s.name || "").filter(Boolean),
          ...doctors.map((d) => d.specialization || d.specialty || "").filter(Boolean),
        ]),
      ),
    ],
    [specializations, doctors],
  );

  const [dateRange, setDateRange] = useState("");
  const [patient, setPatient] = useState("All");
  const [location, setLocation] = useState("All");
  const [practitioner, setPractitioner] = useState("All");
  const [designation, setDesignation] = useState("All");
  const [status, setStatus] = useState("All");

  const handleRunReport = (e: React.FormEvent) => {
    e.preventDefault();
    onApplyFilter({
      dateRange: dateRange.trim(),
      patient: patient === "All" ? undefined : patient,
      location: location === "All" ? undefined : location,
      practitioner: practitioner === "All" ? undefined : practitioner,
      designation: designation === "All" ? undefined : designation,
      status: status === "All" ? undefined : status,
    });
  };

  const handleResetFilters = () => {
    setDateRange("");
    setPatient("All");
    setLocation("All");
    setPractitioner("All");
    setDesignation("All");
    setStatus("All");
    onReset();
  };

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xs border border-slate-200 dark:border-slate-800 p-4 shadow-xs">
      <form onSubmit={handleRunReport} className="space-y-4">
        {/* 6 Filters Grid (3 columns on lg screens, matching col-lg-4 in original) */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {/* 1. Date Range */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Date
            </Label>
            <div className="relative">
              <Input
                value={dateRange}
                onChange={(e) => setDateRange(e.target.value)}
                placeholder="Select Date Range"
                className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs pr-8"
              />
              <Calendar className="w-3.5 h-3.5 text-slate-400 absolute right-2.5 top-2.5 pointer-events-none" />
            </div>
          </div>

          {/* 2. Patient */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Patient
            </Label>
            <Select value={patient} onValueChange={setPatient}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Patient" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {patientOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 3. Location */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Location
            </Label>
            <Select value={location} onValueChange={setLocation}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Location" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {locationOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 4. Practitioner */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Practitioner
            </Label>
            <Select value={practitioner} onValueChange={setPractitioner}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Practitioner" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {practitionerOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 5. Designation */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Designation
            </Label>
            <Select value={designation} onValueChange={setDesignation}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Designation" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {designationOptions.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 6. Status */}
          <div className="space-y-1.5">
            <Label className="text-xs font-medium text-slate-700 dark:text-slate-300">
              Status
            </Label>
            <Select value={status} onValueChange={setStatus}>
              <SelectTrigger className="h-8 text-xs rounded-xs border-slate-200 dark:border-slate-800 shadow-xs">
                <SelectValue placeholder="Select Status" />
              </SelectTrigger>
              <SelectContent
                position="popper"
                side="bottom"
                sideOffset={4}
                className="text-xs rounded-xs"
              >
                {APPOINTMENT_STATUS_OPTIONS.map((opt) => (
                  <SelectItem key={opt} value={opt}>
                    {opt}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Action Trigger Buttons */}
        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={handleResetFilters}
            className="text-xs h-8 px-3 rounded-sm shadow-xs border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 gap-1.5 hover:bg-slate-50 dark:hover:bg-slate-800"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>
          <Button
            type="submit"
            size="sm"
            className="text-xs h-8 px-4 rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs font-medium gap-1.5"
          >
            <Play className="w-3.5 h-3.5 fill-current" />
            Run Report
          </Button>
        </div>
      </form>
    </div>
  );
};
