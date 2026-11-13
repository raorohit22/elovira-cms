/**
 * Clinic Patients Directory Route Orchestrator
 *
 * Route endpoint (`/clinic/patients/`):
 * - Displays all clinical patients matching preclinic `patients.html`.
 * - Standardized enterprise `PageHeader` with breadcrumbs ("Clinic / Patients").
 * - Right-side action bar: Export dropdown ("Download as PDF", "Download as Excel")
 *   and "+ New Patient" CTA linking to `/clinic/patients/create-patient`.
 * - Pure tabular presentation via `PatientTableView` (no grid view per requirements).
 * - Full delete confirmation modal workflow.
 *
 * @module routes/clinic/patients/index
 */

import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { Plus } from "lucide-react";

import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/button";
import { DeleteConfirmModal } from "@/components/common/DeleteConfirmModal";

import { PatientTableView } from "@/features/patients/components/PatientTableView";
import { INITIAL_PATIENTS } from "@/features/patients/services/patientData";
import type { Patient } from "@/features/patients/types/patient";

export const Route = createFileRoute("/clinic/patients/")({
  component: PatientsPage,
});

/**
 * PatientsPage Component
 *
 * Primary enterprise directory for clinic patients.
 */
function PatientsPage() {
  const navigate = useNavigate();
  const [patientsList, setPatientsList] = useState<Patient[]>(INITIAL_PATIENTS);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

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
      setPatientsList((prev) =>
        prev.filter((p) => p.id !== selectedPatient.id),
      );
      setIsDeleteModalOpen(false);
      setSelectedPatient(null);
    }
  };

  return (
    <div className="w-full space-y-4">
      {/* PageHeader with Title, Dynamic Badge, Breadcrumb & Actions */}
      <PageHeader
        title=""
        breadcrumb={[{ title: "Clinic", path: "#" }, { title: "Patients" }]}
        actions={
          <div className="flex items-center gap-2">
            {/* New Patient CTA */}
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

      {/* Main Tabular View */}
      <PatientTableView
        patients={patientsList}
        onEdit={handleEditPatient}
        onDelete={handleDeletePrompt}
      />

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
