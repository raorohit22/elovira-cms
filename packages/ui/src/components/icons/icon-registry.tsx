/**
 * @file icon-registry.tsx
 * @description Centralized keyed lookup registry and unified `<AnimatedIcon />` renderer
 * mapping semantic module/entity keys to Elovira proprietary animated SVG icons.
 */

import { AnimatedAppointmentIcon } from "./batch1/AnimatedAppointmentIcon";
import { AnimatedDoctorIcon } from "./batch1/AnimatedDoctorIcon";
import { AnimatedEncounterIcon } from "./batch1/AnimatedEncounterIcon";
import { AnimatedMastersIcon } from "./batch1/AnimatedMastersIcon";
import { AnimatedMedicalRecordsIcon } from "./batch1/AnimatedMedicalRecordsIcon";
import { AnimatedPatientsIcon } from "./batch1/AnimatedPatientsIcon";
import { AnimatedPrescriptionIcon } from "./batch1/AnimatedPrescriptionIcon";
import type {
  AnimatedIconComponent,
  AnimatedIconProps,
  EloviraIconKey,
  IconCatalogMeta,
} from "./icon-types";

/** Central map keyed strictly by canonical Elovira semantic icon keys. */
export const ELOVIRA_ANIMATED_ICON_REGISTRY: Readonly<
  Record<EloviraIconKey, AnimatedIconComponent>
> = {
  patients: AnimatedPatientsIcon,
  doctors: AnimatedDoctorIcon,
  appointments: AnimatedAppointmentIcon,
  encounters: AnimatedEncounterIcon,
  prescriptions: AnimatedPrescriptionIcon,
  medical_records: AnimatedMedicalRecordsIcon,
  masters: AnimatedMastersIcon,
};

/** Descriptive metadata catalog backing dev previews and architecture documentation. */
export const ELOVIRA_ICON_CATALOG: readonly IconCatalogMeta[] = [
  {
    key: "patients",
    label: "Patients",
    batch: 1,
    category: "clinical",
    modules: ["registrations", "clinic_patients", "nurse_patients"],
    motionSummary: "Intake cross badge floats gently with soft pulse emphasis",
  },
  {
    key: "doctors",
    label: "Doctors",
    batch: 1,
    category: "clinical",
    modules: ["opd", "clinic_practitioners", "doctor_portal"],
    motionSummary: "Stethoscope bell & draped tubing sway gently on hover",
  },
  {
    key: "appointments",
    label: "Appointments",
    batch: 1,
    category: "clinical",
    modules: ["scheduling", "clinic_appointments", "doc_appts"],
    motionSummary: "Confirmation stroke draws across schedule while dial hand sweeps",
  },
  {
    key: "encounters",
    label: "Encounters & Assessments",
    batch: 1,
    category: "clinical",
    modules: ["clin_assess", "clin_cds", "opd"],
    motionSummary: "Telemetry ECG waveform draws live + status node pulses",
  },
  {
    key: "prescriptions",
    label: "Prescriptions",
    batch: 1,
    category: "clinical",
    modules: ["doc_rx", "pharmacy"],
    motionSummary: "Dual-tone capsule lifts cleanly while dosage line draws",
  },
  {
    key: "medical_records",
    label: "Medical Records",
    batch: 1,
    category: "clinical",
    modules: ["patient-docs", "documents_printing"],
    motionSummary: "Clinical dossier document fans upward from Royal Blue pocket",
  },
  {
    key: "masters",
    label: "Masters MDM",
    batch: 1,
    category: "platform",
    modules: ["masters"],
    motionSummary: "Three-tier master data plates elevate in staggered sequence",
  },
];

/** Resolves an animated icon component by key, returning undefined for unregistered keys. */
export function resolveAnimatedIcon(key: string): AnimatedIconComponent | undefined {
  if (key in ELOVIRA_ANIMATED_ICON_REGISTRY) {
    return ELOVIRA_ANIMATED_ICON_REGISTRY[key as EloviraIconKey];
  }
  return undefined;
}

/** Checks whether a semantic icon key has a registered proprietary animated SVG. */
export function hasAnimatedIcon(key: string): key is EloviraIconKey {
  return key in ELOVIRA_ANIMATED_ICON_REGISTRY;
}

export interface AnimatedIconComponentProps extends AnimatedIconProps {
  /** Semantic icon key from `ELOVIRA_ANIMATED_ICON_REGISTRY`. */
  name: EloviraIconKey;
}

/**
 * Unified declarative icon component rendering any registered proprietary animated icon.
 */
export function AnimatedIcon({ name, ...props }: AnimatedIconComponentProps) {
  const Icon = ELOVIRA_ANIMATED_ICON_REGISTRY[name];
  return <Icon {...props} />;
}
