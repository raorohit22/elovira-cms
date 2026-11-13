/**
 * @file index.tsx
 * @description Nurse Patients directory route matching nurses-patients.html.
 *
 * @module routes/nurse-patients/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { NursePatientsList } from "@/features/nurse-portal/patients/components/NursePatientsList";

export const Route = createFileRoute("/nurse-patients/")({
  component: NursePatientsPage,
});

function NursePatientsPage() {
  return <NursePatientsList />;
}
