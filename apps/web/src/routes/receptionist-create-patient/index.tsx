/**
 * @file index.tsx
 * @description Receptionist Register Patient route matching receptionist-create-patient.html.
 *
 * @module routes/receptionist-create-patient/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { ReceptionistCreatePatientForm } from "@/features/receptionist-portal/patients/components/ReceptionistCreatePatientForm";

export const Route = createFileRoute("/receptionist-create-patient/")({
  component: ReceptionistCreatePatientPage,
});

function ReceptionistCreatePatientPage() {
  return <ReceptionistCreatePatientForm />;
}
