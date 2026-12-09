/**
 * Clinic Create/Edit Patient Route Orchestrator
 * @module routes/clinic/patients/create-patient
 */

import { useSearchParams } from "react-router";
import { PatientRegistrationForm } from "@/features/patients/components/PatientRegistrationForm";

export default function CreatePatientPage() {
  const [searchParams] = useSearchParams();
  const id = searchParams.get("id") || undefined;
  return <PatientRegistrationForm patientId={id} backTo="/clinic/patients" />;
}
