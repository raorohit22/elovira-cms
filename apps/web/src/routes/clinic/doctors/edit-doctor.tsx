/**
 * Clinic Edit Doctor Profile Route Orchestrator
 * @module routes/clinic/doctors/edit-doctor
 */

import { Link, useNavigate, useSearchParams } from "react-router";
import { ChevronLeft, Loader2, AlertCircle } from "lucide-react";
import { toast } from "sonner";
import { withSearch } from "@/router/navigation";

import { Button } from "@elovira/ui";
import { DoctorForm } from "@/features/doctors/components/DoctorForm";
import type { Doctor } from "@/features/doctors/types/doctor";
import { useDoctor, useDoctors, useUpdateDoctor } from "@/lib/hooks/use-doctors";
import type { ApiError } from "@/lib/api-client";
import defaultDocAvatar from "@/assets/img/doctors/doctor-01.jpg";

function splitDoctorName(rawName: string): { firstName: string; lastName: string } {
  const clean = rawName.replace(/^Dr\.?\s+/i, "").trim();
  const parts = clean.split(/\s+/).filter(Boolean);
  return {
    firstName: parts[0] || "Doctor",
    lastName: parts.slice(1).join(" ") || "Practitioner",
  };
}

function EditDoctorPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id") || undefined;
  const { data: fallbackDocs = [] } = useDoctors(1, 1);
  const resolvedId = id || fallbackDocs[0]?.id || "";

  const { data: apiDoc, isLoading, isError } = useDoctor(resolvedId);
  const updateDoctor = useUpdateDoctor(resolvedId);

  if (isLoading || (!id && !fallbackDocs.length)) {
    return (
      <div className="flex items-center justify-center py-12 text-xs text-muted-foreground gap-2">
        <Loader2 className="w-4 h-4 animate-spin text-primary" /> Loading practitioner profile...
      </div>
    );
  }

  if (isError || !apiDoc) {
    return (
      <div className="p-6 border border-rose-200 rounded-sm bg-rose-50/50 text-xs flex items-center justify-between">
        <span className="flex items-center gap-2 text-rose-700">
          <AlertCircle className="w-4 h-4" /> Practitioner not found.
        </span>
        <Button asChild size="sm"><Link to="/clinic/doctors">Back to Doctors</Link></Button>
      </div>
    );
  }

  const initialDoctor: Partial<Doctor> = {
    id: apiDoc.id,
    name: `Dr. ${apiDoc.firstName} ${apiDoc.lastName}`.trim(),
    email: apiDoc.email || "",
    phone: apiDoc.phone || "",
    department: apiDoc.specialty,
    specialization: apiDoc.specialty as Doctor["specialization"],
    consultationFee: apiDoc.consultationFee,
    licenseNumber: apiDoc.licenseNumber,
    status: apiDoc.isActive ? "Available" : "Unavailable",
    avatar: defaultDocAvatar,
  };

  const handleUpdateDoctor = async (values: Partial<Doctor>) => {
    const { firstName, lastName } = splitDoctorName(values.name || `${apiDoc.firstName} ${apiDoc.lastName}`);
    try {
      await updateDoctor.mutateAsync({
        licenseNumber: values.licenseNumber?.trim() || apiDoc.licenseNumber,
        firstName,
        lastName,
        specialty: String(values.specialization || values.department || apiDoc.specialty),
        phone: values.phone?.trim() || undefined,
        email: values.email?.trim() || undefined,
        consultationFee: Number(values.consultationFee ?? apiDoc.consultationFee),
      });
      toast.success(`Dr. ${firstName} ${lastName} updated successfully`);
      navigate(withSearch("/clinic/doctors/doctor-details", { id: resolvedId }));
    } catch (err) {
      const apiErr = err as ApiError;
      const msg = Array.isArray(apiErr?.message) ? apiErr.message.join(", ") : apiErr?.message;
      toast.error(msg || "Failed to update practitioner");
    }
  };

  return (
    <div className="w-full space-y-4 max-w-5xl mx-auto">
      <div>
        <Button asChild variant="ghost" size="sm" className="h-8 px-2 text-xs font-semibold text-slate-500">
          <Link to={withSearch("/clinic/doctors/doctor-details", { id: resolvedId })}>
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back to Doctor Profile
          </Link>
        </Button>
      </div>

      <DoctorForm
        initialDoctor={initialDoctor}
        mode="edit"
        onSubmit={handleUpdateDoctor}
        onCancel={() => navigate(withSearch("/clinic/doctors/doctor-details", { id: resolvedId }))}
      />
    </div>
  );
}
export default EditDoctorPage;
