/**
 * Clinic Patients Directory Route Orchestrator
 *
 * Route endpoint (`/clinic/patients/`):
 * - Fetches patient data from the API via React Query hooks.
 * - Falls back to mock INITIAL_PATIENTS when the backend is unavailable.
 * - Standardized enterprise `PageHeader` with breadcrumbs ("Clinic / Patients").
 * - Right-side action bar: "+ New Patient" CTA linking to `/clinic/patients/create-patient`.
 * - Pure tabular presentation via `PatientTableView`.
 * - Full delete confirmation modal workflow.
 *
 * @module routes/clinic/patients/index
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState, useMemo } from "react";
import { Plus, Loader2 } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { PatientTableView } from "@/features/patients/components/PatientTableView";
import { INITIAL_PATIENTS } from "@/features/patients/services/patientData";
import type { Patient } from "@/features/patients/types/patient";
import { usePatients, useDeletePatient } from "@/lib/hooks/use-patients";

export const Route = createFileRoute("/clinic/patients/")(  {
  component: PatientsPage,
});

/**
 * Adapts API patient shape to the presentational Patient type used by PatientTableView.
 * Keeps the UI contract stable regardless of backend response shape.
 */
function adaptApiPatient(apiPatient: Record<string, unknown>): Patient {
  const p = apiPatient;
  return {
    id: String(p.id ?? ''),
    name: `${p.firstName ?? ''} ${p.lastName ?? ''}`.trim(),
    avatar: String(p.avatar ?? '/src/assets/img/users/user-08.jpg'),
    age: p.dateOfBirth
      ? Math.floor(
          (Date.now() - new Date(String(p.dateOfBirth)).getTime()) /
            (365.25 * 24 * 60 * 60 * 1000),
        )
      : 0,
    gender: (String(p.gender ?? 'Other').charAt(0).toUpperCase() +
      String(p.gender ?? 'other').slice(1)) as Patient['gender'],
    phone: String(p.phone ?? '—'),
    doctor: {
      id: '',
      name: 'Unassigned',
      avatar: '/src/assets/img/doctors/doctor-01.jpg',
      specialization: '',
    },
    address: String(p.address ?? '—'),
    lastVisit: p.updatedAt
      ? new Date(String(p.updatedAt)).toLocaleDateString('en-US', {
          day: '2-digit',
          month: 'short',
          year: 'numeric',
        })
      : '—',
    status: p.status === 'active' ? 'Available' : 'Unavailable',
    email: String(p.email ?? ''),
  };
}

/**
 * PatientsPage Component
 *
 * Primary enterprise directory for clinic patients.
 * Uses live API data when available, gracefully falls back to mock data.
 */
function PatientsPage() {
  const navigate = useNavigate();
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  // Fetch from API with React Query
  const { data: apiData, isLoading, isError } = usePatients(1, 100);
  const deleteMutation = useDeletePatient();

  // Adapt API data or fall back to mock data
  const patientsList = useMemo<Patient[]>(() => {
    if (apiData?.data && apiData.data.length > 0) {
      return apiData.data.map((p) =>
        adaptApiPatient(p as unknown as Record<string, unknown>),
      );
    }
    // Fallback to mock data when API is unavailable or empty
    return INITIAL_PATIENTS;
  }, [apiData]);

  const handleEditPatient = (patient: Patient) => {
    navigate({
      to: "/clinic/patients/create-patient",
      search: { id: patient.id },
    });
  };

  const handleDeletePrompt = (patient: Patient) => {
    setSelectedPatient(patient);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = () => {
    if (selectedPatient) {
      deleteMutation.mutate(selectedPatient.id);
      setIsDeleteModalOpen(false);
      setSelectedPatient(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* PageHeader with Title, Breadcrumb & Actions */}
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Patients" }]}
        actions={
          <div className="flex items-center gap-2">
            <Link to="/clinic/patients/create-patient">
              <Button
                size="sm"
                className="rounded-sm bg-primary hover:bg-primary-hover text-white shadow-xs text-xs font-medium"
              >
                <Plus className="w-4 h-4 mr-1.5" />
                New Patient
              </Button>
            </Link>
          </div>
        }
      />

      {/* Loading Indicator */}
      {isLoading && (
        <div className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-primary" />
          <span className="ml-2 text-sm text-muted-foreground">Loading patients...</span>
        </div>
      )}

      {/* API Error Notice */}
      {isError && !isLoading && (
        <div className="rounded-sm border border-amber-200 bg-amber-50 dark:bg-amber-950/20 dark:border-amber-800 px-4 py-2 text-xs text-amber-700 dark:text-amber-400">
          Unable to connect to the server. Showing sample data.
        </div>
      )}

      {/* Main Tabular View */}
      {!isLoading && (
        <PatientTableView
          patients={patientsList}
          onEdit={handleEditPatient}
          onDelete={handleDeletePrompt}
        />
      )}

      {/* Delete Confirmation Modal */}
      <DeleteConfirmModal
        isOpen={isDeleteModalOpen}
        onClose={() => setIsDeleteModalOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete Patient Record"
        description={
          selectedPatient
            ? `Are you sure you want to permanently delete patient "${selectedPatient.name}"? This action cannot be undone.`
            : "Are you sure you want to delete this patient?"
        }
      />
    </div>
  );
}

export default PatientsPage;
