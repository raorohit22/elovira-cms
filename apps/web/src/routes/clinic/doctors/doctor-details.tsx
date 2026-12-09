/**
 * Clinic Doctor Details Profile Route Orchestrator
 * @module routes/clinic/doctors/doctor-details
 */

import { createFileRoute, Link } from "@tanstack/react-router";
import { AlertCircle, ChevronLeft, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

import { DoctorDetailHeader } from "@/features/doctors/components/DoctorDetailHeader";
import { DoctorAvailability } from "@/features/doctors/components/DoctorAvailability";
import { DoctorBioSection } from "@/features/doctors/components/DoctorBioSection";
import { DoctorAboutSidebar } from "@/features/doctors/components/DoctorAboutSidebar";
import type { Doctor } from "@/features/doctors/types/doctor";
import { useDoctor, useDoctors } from "@/lib/hooks/use-doctors";
import defaultDocAvatar from "@/assets/img/doctors/doctor-01.jpg";

interface DoctorDetailsSearchParams {
  id?: string;
}

export const Route = createFileRoute("/clinic/doctors/doctor-details")({
  validateSearch: (search: Record<string, unknown>): DoctorDetailsSearchParams => ({
    id: typeof search.id === "string" && search.id ? search.id : undefined,
  }),
  component: DoctorDetailsPage,
});

function DoctorDetailsPage() {
  const { id } = Route.useSearch();
  const { data: fallbackDocs = [] } = useDoctors(1, 1);
  const resolvedId = id || fallbackDocs[0]?.id || "";
  const { data: apiDoc, isLoading, isError, refetch } = useDoctor(resolvedId);

  if (isLoading || (!id && !fallbackDocs.length)) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-muted-foreground gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading doctor profile...
      </div>
    );
  }

  if (isError || !apiDoc) {
    return (
      <div className="p-6 border border-rose-200 rounded-sm bg-rose-50/50 text-xs flex items-center justify-between">
        <span className="flex items-center gap-2 text-rose-700">
          <AlertCircle className="w-4 h-4" /> Practitioner record not found.
        </span>
        <div className="flex gap-2">
          <Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button>
          <Button asChild size="sm"><Link to="/clinic/doctors">Back to Doctors</Link></Button>
        </div>
      </div>
    );
  }

  const doctor: Doctor = {
    id: apiDoc.id,
    name: `Dr. ${apiDoc.firstName} ${apiDoc.lastName}`.trim(),
    specialization: apiDoc.specialty as Doctor["specialization"],
    department: apiDoc.specialty,
    qualification: "MD, Board Certified",
    avatar: defaultDocAvatar,
    status: apiDoc.isActive ? "Available" : "Unavailable",
    availableDate: "Mon - Fri",
    consultationFee: Number(apiDoc.consultationFee ?? 0),
    consultationDuration: "20 Min",
    clinic: "Elovira Medical Center",
    phone: apiDoc.phone || "—",
    email: apiDoc.email || "—",
    location: "Outpatient Clinic",
    dob: "—",
    bloodGroup: "—",
    experience: "Board Certified",
    gender: "—",
    licenseNumber: apiDoc.licenseNumber,
    bio: `${apiDoc.firstName} ${apiDoc.lastName} practices in ${apiDoc.specialty} (License ${apiDoc.licenseNumber}).`,
  };

  return (
    <div className="w-full space-y-4">
      <div>
        <Button asChild variant="ghost" size="sm" className="rounded-sm h-8 px-2 text-xs font-semibold text-slate-500">
          <Link to="/clinic/doctors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Doctors
          </Link>
        </Button>
      </div>

      <DoctorDetailHeader doctor={doctor} />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className="lg:col-span-8 space-y-4">
          <DoctorAvailability schedule={doctor.schedule as Record<string, Array<{ start: string; end: string }>> | undefined} />
          <DoctorBioSection doctor={doctor} />
        </div>
        <div className="lg:col-span-4 space-y-4">
          <DoctorAboutSidebar doctor={doctor} />
        </div>
      </div>
    </div>
  );
}
export default DoctorDetailsPage;
