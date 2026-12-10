/**
 * Clinic Doctors Directory Route Orchestrator
 * @module routes/clinic/doctors/index
 */

import { Link, useNavigate, useSearchParams } from "react-router";
import { withSearch } from "@/router/navigation";
import { useState, useMemo } from "react";
import { Plus, LayoutGrid, List as ListIcon, Loader2, AlertCircle, RefreshCw, Stethoscope } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { DoctorCard } from "@/features/doctors/components/DoctorCard";
import { DoctorTableView } from "@/features/doctors/components/DoctorTableView";
import type { Doctor } from "@/features/doctors/types/doctor";
import { useDoctors, useDeleteDoctor, type Doctor as ApiDoctor } from "@/lib/hooks/use-doctors";
import defaultDocAvatar from "@/assets/img/doctors/doctor-01.jpg";

function adaptApiDoctor(apiDoc: ApiDoctor): Doctor {
  return {
    id: apiDoc.id,
    name: `Dr. ${apiDoc.firstName} ${apiDoc.lastName}`.trim(),
    specialization: (apiDoc.specialty || apiDoc.specialization || "General Practitioner") as Doctor["specialization"],
    department: apiDoc.specialty || "",
    qualification: "MBBS, MD",
    avatar: defaultDocAvatar,
    status: apiDoc.isActive ? "Available" : "Unavailable",
    availableDate: "Mon - Fri",
    consultationFee: Number(apiDoc.consultationFee ?? 0),
    consultationDuration: "20 min",
    clinic: "Elovira Medical Center",
    phone: apiDoc.phone || "—",
    email: apiDoc.email || "",
    location: "",
    dob: "",
    bloodGroup: "",
    experience: "",
    gender: "",
    licenseNumber: apiDoc.licenseNumber || "",
    bio: "",
  };
}

export default function DoctorsPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const initialView = searchParams.get("view") === "list" ? "list" : "grid";
  const [viewMode, setViewMode] = useState<"grid" | "list">(initialView);
  const [doctorToDelete, setDoctorToDelete] = useState<Doctor | null>(null);

  const { data: apiData = [], isLoading, isError, refetch } = useDoctors(1, 100);
  const deleteMutation = useDeleteDoctor();

  const doctorsList = useMemo<Doctor[]>(() => apiData.map(adaptApiDoctor), [apiData]);

  const handleEditDoctor = (doctor: Doctor) => {
    navigate(withSearch("/clinic/doctors/edit-doctor", { id: doctor.id }));
  };

  const handleConfirmDelete = async () => {
    if (!doctorToDelete) return;
    try {
      await deleteMutation.mutateAsync(doctorToDelete.id);
      toast.success(`${doctorToDelete.name} archived`);
    } catch {
      toast.error("Failed to archive practitioner");
    } finally {
      setDoctorToDelete(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "/" }, { title: "Doctors" }]}
        actions={
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-sm shadow-xs p-0.5 gap-0.5">
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setViewMode("list")}
                title="List View"
                className={`w-7 h-7 rounded-sm p-0 ${viewMode === "list" ? "bg-slate-100 dark:bg-slate-800 text-primary" : "text-slate-400"}`}
              >
                <ListIcon className="w-4 h-4" />
              </Button>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                onClick={() => setViewMode("grid")}
                title="Grid View"
                className={`w-7 h-7 rounded-sm p-0 ${viewMode === "grid" ? "bg-slate-100 dark:bg-slate-800 text-primary" : "text-slate-400"}`}
              >
                <LayoutGrid className="w-4 h-4" />
              </Button>
            </div>
            <PermissionGate permission="clinic:practitioners:write">
              <Link to="/clinic/doctors/add-doctor">
                <Button size="sm" className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs">
                  <Plus className="w-4 h-4 mr-1.5" />
                  Add Doctor
                </Button>
              </Link>
            </PermissionGate>
          </div>
        }
      />

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading doctors...</span>
        </div>
      )}

      {isError && !isLoading && (
        <div className="rounded-sm border border-rose-200 bg-rose-50 dark:bg-rose-950/20 px-4 py-3 text-xs text-rose-700 flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4" /> Unable to load practitioners from server.
          </span>
          <Button size="sm" variant="outline" onClick={() => refetch()} className="h-7 text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1" /> Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && doctorsList.length === 0 && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-sm bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <Stethoscope className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-sm font-semibold">No active practitioners found</p>
          <PermissionGate permission="clinic:practitioners:write">
            <Button asChild size="sm"><Link to="/clinic/doctors/add-doctor">Add First Practitioner</Link></Button>
          </PermissionGate>
        </div>
      )}

      {!isLoading && !isError && doctorsList.length > 0 && viewMode === "grid" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {doctorsList.map((doctor) => (
            <DoctorCard key={doctor.id} doctor={doctor} onEdit={handleEditDoctor} onDelete={setDoctorToDelete} />
          ))}
        </div>
      )}

      {!isLoading && !isError && doctorsList.length > 0 && viewMode === "list" && (
        <DoctorTableView doctors={doctorsList} onEdit={handleEditDoctor} onDelete={setDoctorToDelete} />
      )}

      <DeleteConfirmModal
        isOpen={Boolean(doctorToDelete)}
        onClose={() => setDoctorToDelete(null)}
        onConfirm={handleConfirmDelete}
        title="Archive Practitioner"
        description={doctorToDelete ? `Archive ${doctorToDelete.name}? Existing historical records remain intact.` : ""}
      />
    </div>
  );
}