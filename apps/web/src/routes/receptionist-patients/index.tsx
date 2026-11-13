/**
 * @file index.tsx
 * @description Receptionist Patients directory route matching receptionist-patients.html.
 *
 * @module routes/receptionist-patients/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistPatientsList } from "@/features/receptionist-portal/patients/components/ReceptionistPatientsList";

export const Route = createFileRoute("/receptionist-patients/")({
  component: ReceptionistPatientsPage,
});

function ReceptionistPatientsPage() {
  return <ReceptionistPatientsList />;
}
