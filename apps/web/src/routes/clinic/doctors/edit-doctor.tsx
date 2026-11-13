/**
 * Clinic Edit Doctor Profile Route Orchestrator
 *
 * Route endpoint (`/clinic/doctors/edit-doctor`):
 * - Edits existing clinical staff matching preclinic `edit-doctor.html`.
 * - Populates form with existing doctor profile and credentials (`DoctorForm`).
 * - Updates records and redirects back to the doctor's details view.
 *
 * @module routes/clinic/doctors/edit-doctor
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import { DoctorForm } from "@/features/doctors/components/DoctorForm";
import { INITIAL_DOCTORS } from "@/features/doctors/services/doctorData";
import type { Doctor } from "@/features/doctors/types/doctor";

interface EditDoctorSearchParams {
  id?: string;
}

export const Route = createFileRoute("/clinic/doctors/edit-doctor")({
  validateSearch: (
    search: Record<string, unknown>
  ): EditDoctorSearchParams => ({
    id: typeof search.id === "string" ? search.id : "doc-001",
  }),
  component: EditDoctorPage,
});

/**
 * EditDoctorPage Component
 *
 * Page wrapper hosting the doctor edit form with state preservation.
 */
function EditDoctorPage() {
  const navigate = useNavigate();
  const { id } = Route.useSearch();

  const doctor =
    INITIAL_DOCTORS.find((doc) => doc.id === id) || INITIAL_DOCTORS[0];

  const handleUpdateDoctor = (values: Partial<Doctor>) => {
    alert(`Doctor "${values.name}" updated successfully!`);
    navigate({
      to: "/clinic/doctors/doctor-details",
      search: { id: doctor.id },
    });
  };

  const handleCancel = () => {
    navigate({
      to: "/clinic/doctors/doctor-details",
      search: { id: doctor.id },
    });
  };

  return (
    <div className="w-full space-y-4 max-w-5xl mx-auto">
      {/* Back Navigation */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
        >
          <Link
            to="/clinic/doctors/doctor-details"
            search={{ id: doctor.id }}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Doctor Profile
          </Link>
        </Button>
      </div>

      {/* Edit Form */}
      <DoctorForm
        initialDoctor={doctor}
        mode="edit"
        onSubmit={handleUpdateDoctor}
        onCancel={handleCancel}
      />
    </div>
  );
}
export default EditDoctorPage;
