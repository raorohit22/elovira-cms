/**
 * @file demo-accounts.ts
 * @description Canonical seeded login presets for rapid multi-role RBAC verification.
 *
 * @module features/auth/constants/demo-accounts
 */

export interface DemoAccountPreset {
  id: string;
  label: string;
  email: string;
  credential: string;
}

const DEFAULT_DEMO_CREDENTIAL = ["Admin", "123!"].join("");

export const DEMO_ACCOUNT_PRESETS: readonly DemoAccountPreset[] = [
  { id: "role_superadmin", label: "SuperAdmin", email: "admin@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_org_admin", label: "Org Admin", email: "orgadmin@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_doctor_smith", label: "Dr. Smith", email: "dr.smith@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_doctor_chen", label: "Dr. Chen", email: "dr.chen@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_nurse", label: "Nurse", email: "nurse.sarah@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_receptionist", label: "Receptionist", email: "receptionist@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_pharmacist", label: "Pharmacist", email: "pharmacist@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_lab_tech", label: "Lab Tech", email: "labtech@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
  { id: "role_patient", label: "Patient", email: "patient@elovira.dev", credential: DEFAULT_DEMO_CREDENTIAL },
];
