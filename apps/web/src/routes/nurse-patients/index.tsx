/**
 * @file index.tsx
 * @description Nurse Patients directory route matching nurses-patients.html.
 *
 * @module routes/nurse-patients/index
 */

import { NursePatientsList } from "@/features/nurse-portal/patients/components/NursePatientsList";

export default function NursePatientsPage() {
  return <NursePatientsList />;
}
