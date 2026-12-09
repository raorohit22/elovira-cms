/**
 * @file ReceptionistCreatePatientForm.tsx
 * @description Front-desk patient intake delegating directly to PatientRegistrationForm.
 * @module features/receptionist-portal/patients/components/ReceptionistCreatePatientForm
 */

import React from "react";
import { PatientRegistrationForm } from "@/features/patients/components/PatientRegistrationForm";

export const ReceptionistCreatePatientForm: React.FC = () => {
  return (
    <PatientRegistrationForm
      backTo="/receptionist-patients"
      title="Register Patient"
      subtitle="Intake and register a new patient into the clinic health record system"
    />
  );
};
