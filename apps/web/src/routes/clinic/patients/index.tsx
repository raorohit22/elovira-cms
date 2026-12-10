/**
 * Clinic Patients Directory Route Orchestrator
 * @module routes/clinic/patients/index
 */

import { Link, useNavigate } from "react-router";
import { withSearch } from "@/router/navigation";
import { useState, useMemo } from "react";
import { Plus, Loader2, RefreshCw, AlertCircle, Users } from "lucide-react";
import { toast } from "sonner";

import { PageHeader } from "@/components/common/PageHeader";
import { PermissionGate } from "@/components/auth/PermissionGate";
import { Button } from "@elovira/ui";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";
import { PatientTableView } from "@/features/patients/components/PatientTableView";
import type { Patient } from "@/features/patients/types/patient";
import {
  usePatients,
  useDeletePatient,
  type Patient as ApiPatient,
} from "@/lib/hooks/use-patients";
import userAvatar from "@/assets/img/users/user-08.jpg";
import docAvatar from "@/assets/img/doctors/doctor-01.jpg";

function adaptApiPatient(p: ApiPatient): Patient {
  const dobTime = p.dateOfBirth ? new Date(p.dateOfBirth).getTime() : NaN;
  const age = Number.isFinite(dobTime)
    ? Math.max(0, Math.floor((Date.now() - dobTime) / (365.25 * 24 * 60 * 60 * 1000)))
    : 0;
  const genderLabel = (
    p.gender ? p.gender.charAt(0).toUpperCase() + p.gender.slice(1).toLowerCase() : "Other"
  ) as Patient["gender"];

  return {
    id: p.id,
    name: `${p.firstName} ${p.lastName}`.trim(),
    avatar: userAvatar,
    age,
    gender: genderLabel,
    phone: p.phone || "—",
    doctor: {
      id: "",
      name: p.mrn || "Registered",
      avatar: docAvatar,
      specialization: p.bloodGroup ? `Blood Group: ${p.bloodGroup}` : "Outpatient",
    },
    address: [p.address, p.city].filter(Boolean).join(", ") || "—",
    lastVisit: p.updatedAt
      ? new Date(p.updatedAt).toLocaleDateString("en-US", { day: "2-digit", month: "short", year: "numeric" })
      : "—",
    status: p.isActive ? "Available" : "Unavailable",
    email: p.email || "",
  };
}

function PatientsPage() {
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  const { data: apiData = [], isLoading, isError, refetch } = usePatients(1, 100);
  const deleteMutation = useDeletePatient();

  const patientsList = useMemo<Patient[]>(
    () => apiData.map(adaptApiPatient),
    [apiData],
  );

  const handleEditPatient = (patient: Patient) => {
    navigate(withSearch("/clinic/patients/create-patient", { id: patient.id }));
  };

  const handleConfirmDelete = async () => {
    if (!selectedPatient) return;
    try {
      await deleteMutation.mutateAsync(selectedPatient.id);
      toast.success(`Patient "${selectedPatient.name}" archived`);
    } catch {
      toast.error("Failed to archive patient record");
    } finally {
      setIsDeleteModalOpen(false);
      setSelectedPatient(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "/" }, { title: "Patients" }]}
        actions={
          <PermissionGate permission="clinic:patients:write">
            <Button asChild size="sm" className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium">
              <Link to="/clinic/patients/create-patient">
                <Plus className="w-4 h-4 mr-1.5" />
                New Patient
              </Link>
            </Button>
          </PermissionGate>
        }
      />

      {isLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading patients...</span>
        </div>
      )}

      {isError && !isLoading && (
        <div className="rounded-sm border border-rose-200 bg-rose-50 dark:bg-rose-950/20 dark:border-rose-800 px-4 py-3 text-xs text-rose-700 dark:text-rose-400 flex items-center justify-between">
          <span className="inline-flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            Unable to load patients from the server.
          </span>
          <Button size="sm" variant="outline" onClick={() => refetch()} className="h-7 text-xs">
            <RefreshCw className="w-3.5 h-3.5 mr-1" />
            Retry
          </Button>
        </div>
      )}

      {!isLoading && !isError && patientsList.length === 0 && (
        <div className="border border-slate-200 dark:border-slate-800 rounded-sm bg-white dark:bg-slate-900 p-10 text-center space-y-3">
          <Users className="w-8 h-8 mx-auto text-slate-400" />
          <p className="text-sm font-semibold">No active patients found</p>
          <Button asChild size="sm" className="rounded-sm">
            <Link to="/clinic/patients/create-patient">Register First Patient</Link>
          </Button>
        </div>
      )}

      {!isLoading && !isError && patientsList.length > 0 && (
        <PatientTableView
          patients={patientsList}
          onEdit={handleEditPatient}
          onDelete={(patient) => {
            setSelectedPatient(patient);
            setIsDeleteModalOpen(true);
          }}
        />
      )}

      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Archive Patient Record"
        description={
          selectedPatient
            ? `Archive patient "${selectedPatient.name}"? Their clinical records remain preserved for compliance.`
            : "Archive this patient?"
        }
      />
    </div>
  );
}

export default PatientsPage;
