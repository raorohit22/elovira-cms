/**
 * Clinic Add New Doctor Route Orchestrator
 *
 * Route endpoint (`/clinic/doctors/add-doctor`):
 * - Onboards new clinical staff matching preclinic `add-doctor.html`.
 * - Renders comprehensive profile, credentials, and practice address form (`DoctorForm`).
 * - Bridges validation and persistence back to the doctors directory.
 *
 * @module routes/clinic/doctors/add-doctor
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";

import { DoctorForm } from "@/features/doctors/components/DoctorForm";
import type { Doctor } from "@/features/doctors/types/doctor";

export const Route = createFileRoute("/clinic/doctors/add-doctor")({
  component: AddDoctorPage,
});

/**
 * AddDoctorPage Component
 *
 * Page wrapper hosting the doctor creation form with breadcrumbs.
 */
function AddDoctorPage() {
  const navigate = useNavigate();

  const handleCreateDoctor = (values: Partial<Doctor>) => {
    // In actual enterprise deployment, calls API / TanStack Mutation
    alert(`Doctor "${values.name}" created successfully!`);
    navigate({ to: "/clinic/doctors" });
  };

  const handleCancel = () => {
    navigate({ to: "/clinic/doctors" });
  };

  return (
    <div className="w-full space-y-4 max-w-5xl mx-auto">
      {/* Back to Doctors Navigation */}
      <div>
        <Button
          asChild
          variant="ghost"
          size="sm"
          className="h-8 px-2 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-primary transition-colors"
        >
          <Link to="/clinic/doctors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Doctors
          </Link>
        </Button>
      </div>

      {/* Doctor Form */}
      <DoctorForm
        mode="create"
        onSubmit={handleCreateDoctor}
        onCancel={handleCancel}
      />
    </div>
  );
}
export default AddDoctorPage;
