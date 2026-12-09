/**
 * Clinic Create/Edit Patient Route Orchestrator
 * @module routes/clinic/patients/create-patient
 */

import { createFileRoute } from "@tanstack/react-router";
import { PatientRegistrationForm } from "@/features/patients/components/PatientRegistrationForm";

interface CreatePatientSearch {
  id?: string;
}

export const Route = createFileRoute("/clinic/patients/create-patient")({
  validateSearch: (search: Record<string, unknown>): CreatePatientSearch => ({
    id: typeof search.id === "string" && search.id ? search.id : undefined,
  }),
  component: CreatePatientPage,
});

function CreatePatientPage() {
  const { id } = Route.useSearch();
  return <PatientRegistrationForm patientId={id} backTo="/clinic/patients" />;
}
export default CreatePatientPage;
