/**
 * @file index.tsx
 * @description Receptionist Patients directory route matching receptionist-patients.html.
 *
 * @module routes/receptionist-patients/index
 */

import { ReceptionistPatientsList } from "@/features/receptionist-portal/patients/components/ReceptionistPatientsList";

export default function ReceptionistPatientsPage() {
  return <ReceptionistPatientsList />;
}
