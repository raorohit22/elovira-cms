/**
 * Clinic Doctor Details Profile Route Orchestrator
 *
 * Route endpoint (`/clinic/doctors/doctor-details`):
 * - Displays complete physician portfolio matching preclinic `doctor-details.html`.
 * - Profile banner card with appointment booking CTA (`DoctorDetailHeader`).
 * - Interactive weekly availability slot selector (`DoctorAvailability`).
 * - Clinical background, education timeline, honors, and board certifications (`DoctorBioSection`).
 * - Doctor metadata and contact quick-facts sidebar (`DoctorAboutSidebar`).
 *
 * @module routes/clinic/doctors/doctor-details
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import { DoctorDetailHeader } from "@/features/doctors/components/DoctorDetailHeader";
import { DoctorAvailability } from "@/features/doctors/components/DoctorAvailability";
import { DoctorBioSection } from "@/features/doctors/components/DoctorBioSection";
import { DoctorAboutSidebar } from "@/features/doctors/components/DoctorAboutSidebar";
import { INITIAL_DOCTORS } from "@/features/doctors/services/doctorData";

interface DoctorDetailsSearchParams {
  id?: string;
}

export const Route = createFileRoute("/clinic/doctors/doctor-details")({
  validateSearch: (
    search: Record<string, unknown>
  ): DoctorDetailsSearchParams => ({
    id: typeof search.id === "string" ? search.id : "doc-001",
  }),
  component: DoctorDetailsPage,
});

/**
 * DoctorDetailsPage Component
 *
 * Dedicated clinical profile view for a single doctor.
 */
function DoctorDetailsPage() {
  const { id } = Route.useSearch();

  // Find the selected doctor or fallback to the first record
  const doctor =
    INITIAL_DOCTORS.find((doc) => doc.id === id) || INITIAL_DOCTORS[0];

  return (
    <div className="w-full space-y-4">
      {/* Back to Doctors Navigation */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="rounded-sm h-8 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
        >
          <Link to="/clinic/doctors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Doctors
          </Link>
        </Button>
      </div>

      {/* Top Banner Profile Header */}
      <DoctorDetailHeader doctor={doctor} />

      {/* Two Column Layout: Main Content (8 cols) & Sidebar (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Left Column: Schedule + Bio + Education + Honors */}
        <div className="lg:col-span-8 space-y-4">
          <DoctorAvailability schedule={doctor.schedule as any} />
          <DoctorBioSection doctor={doctor} />
        </div>

        {/* Right Column: Key Doctor Facts Sidebar */}
        <div className="lg:col-span-4 space-y-4">
          <DoctorAboutSidebar doctor={doctor} />
        </div>
      </div>
    </div>
  );
}
export default DoctorDetailsPage;
