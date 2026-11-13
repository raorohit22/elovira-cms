/**
 * Clinic Patient Details Profile Route Orchestrator
 *
 * Route endpoint (`/clinic/patients/patient-details`):
 * - Displays complete patient medical profile matching `patient-details.html`.
 * - Profile banner with quick contact options and appointment booking trigger.
 * - Key clinical metrics (Blood Group, Attending Physician, Emergency Contact).
 * - Full back-navigation to the main Patients registry.
 *
 * @module routes/clinic/patients/patient-details
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ChevronLeft,
  Phone,
  Calendar,
  MapPin,
  Heart,
  Droplet,
  Stethoscope,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { INITIAL_PATIENTS } from "@/features/patients/services/patientData";

interface PatientDetailsSearchParams {
  id?: string;
}

export const Route = createFileRoute("/clinic/patients/patient-details")({
  validateSearch: (
    search: Record<string, unknown>
  ): PatientDetailsSearchParams => ({
    id: typeof search.id === "string" ? search.id : "pat-001",
  }),
  component: PatientDetailsPage,
});

/**
 * PatientDetailsPage Component
 *
 * Dedicated profile view for a single patient record.
 */
function PatientDetailsPage() {
  const { id } = Route.useSearch();

  // Find the selected patient or fallback to first record
  const patient =
    INITIAL_PATIENTS.find((p) => p.id === id) || INITIAL_PATIENTS[0];

  return (
    <div className="w-full space-y-4">
      {/* Back to Patients Navigation */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="rounded-sm h-8 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
        >
          <Link to="/clinic/patients">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Patients
          </Link>
        </Button>
      </div>

      {/* Top Profile Banner Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs overflow-hidden">
        <div className="p-4 sm:p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          {/* Avatar + Patient Meta */}
          <div className="flex items-center gap-3.5 flex-wrap sm:flex-nowrap">
            <Avatar className="w-16 h-16 sm:w-20 sm:h-20 rounded-sm shrink-0 border border-slate-200 dark:border-slate-700">
              <AvatarImage
                src={patient.avatar}
                alt={patient.name}
                className="object-cover rounded-sm"
              />
              <AvatarFallback className="rounded-sm font-semibold text-base">
                {patient.name.slice(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>

            <div className="min-w-0">
              <div className="flex items-center gap-2 mb-1 flex-wrap">
                <span className="text-xs font-semibold text-primary">
                  #{patient.id.toUpperCase()}
                </span>
                <Badge
                  variant="outline"
                  className={`text-xs font-medium px-2 py-0.5 rounded-sm border ${
                    patient.status === "Available"
                      ? "bg-emerald-50 dark:bg-emerald-950/30 text-emerald-600 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                      : "bg-rose-50 dark:bg-rose-950/30 text-rose-600 dark:text-rose-400 border-rose-200 dark:border-rose-800"
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                      patient.status === "Available" ? "bg-emerald-500" : "bg-rose-500"
                    }`}
                  />
                  {patient.status}
                </Badge>
              </div>

              <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0">
                {patient.name}
              </h4>

              <div className="flex items-center gap-3 mt-1.5 text-xs text-slate-500 dark:text-slate-400 flex-wrap">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400" />
                  {patient.address}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  {patient.phone}
                </span>
                <span>•</span>
                <span className="inline-flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-slate-400" />
                  Last Visit: {patient.lastVisit}
                </span>
              </div>
            </div>
          </div>

          {/* Action CTA */}
          <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
            <Link to="/applications/full-calendar">
              <Button
                size="sm"
                className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
              >
                <Calendar className="w-4 h-4 mr-1.5" />
                Book Appointment
              </Button>
            </Link>
          </div>
        </div>
      </div>

      {/* Two Column Layout: Clinical Quick Facts & Attending Doctor */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
        {/* Left: Patient Metrics */}
        <div className="md:col-span-7 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-4 sm:p-5">
            <h6 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-4 pb-2 border-b border-slate-100 dark:border-slate-800">
              Clinical Vitals & Demographics
            </h6>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Age & Gender
                </span>
                <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  {patient.age} Yrs, {patient.gender}
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Blood Group
                </span>
                <span className="text-sm font-semibold text-rose-600 dark:text-rose-400 flex items-center gap-1">
                  <Droplet className="w-3.5 h-3.5" />
                  O +ve
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Heart Rate
                </span>
                <span className="text-sm font-semibold text-emerald-600 dark:text-emerald-400 flex items-center gap-1">
                  <Heart className="w-3.5 h-3.5" />
                  76 bpm
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Email
                </span>
                <span className="text-xs font-medium text-slate-800 dark:text-slate-200 truncate block">
                  {patient.email || `${patient.name.toLowerCase().replace(/\s+/g, ".")}@example.com`}
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Registered Date
                </span>
                <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  12 Jan 2025
                </span>
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
                <span className="block text-[11px] text-slate-500 dark:text-slate-400 mb-0.5">
                  Insurance Clearance
                </span>
                <span className="text-xs font-semibold text-primary">
                  Verified (#POL-89)
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Attending Doctor Card */}
        <div className="md:col-span-5 space-y-4">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-sm shadow-xs p-4 sm:p-5">
            <h6 className="font-semibold text-sm text-slate-900 dark:text-slate-100 mb-3 pb-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1.5">
              <Stethoscope className="w-4 h-4 text-primary" />
              Primary Attending Physician
            </h6>

            <div className="flex items-center gap-3 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-sm border border-slate-100 dark:border-slate-700/50">
              <Avatar className="w-12 h-12 rounded-sm border border-slate-200 dark:border-slate-700 shrink-0">
                <AvatarImage
                  src={patient.doctor.avatar}
                  alt={patient.doctor.name}
                  className="object-cover rounded-sm"
                />
                <AvatarFallback className="text-xs font-semibold rounded-sm">
                  {patient.doctor.name.replace(/^Dr\.\s*/, "").slice(0, 2).toUpperCase()}
                </AvatarFallback>
              </Avatar>

              <div className="min-w-0 flex-1">
                <h6 className="text-sm font-semibold text-slate-900 dark:text-slate-100 m-0 truncate">
                  <Link
                    to="/clinic/doctors/doctor-details"
                    search={{ id: patient.doctor.id }}
                    className="hover:text-primary transition-colors"
                  >
                    {patient.doctor.name}
                  </Link>
                </h6>
                <span className="text-xs text-slate-500 dark:text-slate-400 block mb-1">
                  {patient.doctor.specialization}
                </span>
                <Link
                  to="/clinic/doctors/doctor-details"
                  search={{ id: patient.doctor.id }}
                  className="text-xs font-medium text-primary hover:underline inline-flex items-center"
                >
                  View Doctor Profile →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default PatientDetailsPage;
