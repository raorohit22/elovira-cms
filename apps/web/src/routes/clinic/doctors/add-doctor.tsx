/**
 * Clinic Add New Doctor Route Orchestrator
 * @module routes/clinic/doctors/add-doctor
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ChevronLeft } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { DoctorForm } from "@/features/doctors/components/DoctorForm";
import type { Doctor } from "@/features/doctors/types/doctor";
import { useCreateDoctor } from "@/lib/hooks/use-doctors";
import type { ApiError } from "@/lib/api-client";

export const Route = createFileRoute("/clinic/doctors/add-doctor")({
  component: AddDoctorPage,
});

function splitDoctorName(rawName: string): { firstName: string; lastName: string } {
  const clean = rawName.replace(/^Dr\.?\s+/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "Doctor",
    lastName: parts.slice(1).join(" ") || "Practitioner",
  };
}

function AddDoctorPage() {
  const navigate = useNavigate();
  const createDoctor = useCreateDoctor();

  const handleCreateDoctor = async (values: Partial<Doctor>) => {
    const rawName = (values.name || "").trim();
    if (!rawName || !values.licenseNumber?.trim()) {
      toast.error("Doctor name and medical license number are required");
      return;
    }
    const { firstName, lastName } = splitDoctorName(rawName);
    try {
      await createDoctor.mutateAsync({
        licenseNumber: values.licenseNumber.trim(),
        firstName,
        lastName,
        specialty: String(values.specialization || values.department || "General Medicine"),
        phone: values.phone?.trim() || undefined,
        email: values.email?.trim() || undefined,
        consultationFee: Number(values.consultationFee || 100),
      });
      toast.success(`Dr. ${firstName} ${lastName} onboarded successfully`);
      navigate({ to: "/clinic/doctors" });
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = Array.isArray(apiErr?.message) ? apiErr.message.join(", ") : apiErr?.message;
      toast.error(msg || "Failed to register practitioner");
    }
  };

  return (
    <div className="w-full space-y-4 max-w-5xl mx-auto">
      <div>
        <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-xs font-semibold text-slate-500">
          <Link to="/clinic/doctors">
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Doctors
          </Link>
        </Button>
      </div>

      <DoctorForm
        mode="create"
        onSubmit={handleCreateDoctor}
        onCancel={() => navigate({ to: "/clinic/doctors" })}
      />
    </div>
  );
}
export default AddDoctorPage;
