/**
 * @file icon-registry.tsx
 * @description Centralized keyed lookup registry and unified `<AnimatedIcon />` renderer
 * mapping semantic module/entity keys to all 79 Elovira proprietary animated SVG icons.
 */

import { AnimatedAppointmentIcon } from "./batch1/AnimatedAppointmentIcon";
import { AnimatedDoctorIcon } from "./batch1/AnimatedDoctorIcon";
import { AnimatedEncounterIcon } from "./batch1/AnimatedEncounterIcon";
import { AnimatedMastersIcon } from "./batch1/AnimatedMastersIcon";
import { AnimatedMedicalRecordsIcon } from "./batch1/AnimatedMedicalRecordsIcon";
import { AnimatedPatientsIcon } from "./batch1/AnimatedPatientsIcon";
import { AnimatedPrescriptionIcon } from "./batch1/AnimatedPrescriptionIcon";
import { AnimatedBranchesIcon } from "./batch2/AnimatedBranchesIcon";
import { AnimatedDutyRosterIcon } from "./batch2/AnimatedDutyRosterIcon";
import { AnimatedHealthCheckupIcon } from "./batch2/AnimatedHealthCheckupIcon";
import { AnimatedInventoryIcon } from "./batch2/AnimatedInventoryIcon";
import { AnimatedKioskIcon } from "./batch2/AnimatedKioskIcon";
import { AnimatedLabIcon } from "./batch2/AnimatedLabIcon";
import { AnimatedPharmacyIcon } from "./batch2/AnimatedPharmacyIcon";
import { AnimatedPurchaseIcon } from "./batch2/AnimatedPurchaseIcon";
import { AnimatedQueueIcon } from "./batch2/AnimatedQueueIcon";
import { AnimatedRadiologyIcon } from "./batch2/AnimatedRadiologyIcon";
import { AnimatedServicesIcon } from "./batch2/AnimatedServicesIcon";
import { AnimatedTelehealthIcon } from "./batch2/AnimatedTelehealthIcon";
import { AnimatedVitalsIcon } from "./batch2/AnimatedVitalsIcon";
import { AnimatedAccountsIcon } from "./batch3/AnimatedAccountsIcon";
import { AnimatedAppearanceIcon } from "./batch3/AnimatedAppearanceIcon";
import { AnimatedAssetsIcon } from "./batch3/AnimatedAssetsIcon";
import { AnimatedBillingIcon } from "./batch3/AnimatedBillingIcon";
import { AnimatedDashboardIcon } from "./batch3/AnimatedDashboardIcon";
import { AnimatedEmployeesIcon } from "./batch3/AnimatedEmployeesIcon";
import { AnimatedExpensesIcon } from "./batch3/AnimatedExpensesIcon";
import { AnimatedInsuranceClaimsIcon } from "./batch3/AnimatedInsuranceClaimsIcon";
import { AnimatedNotificationsIcon } from "./batch3/AnimatedNotificationsIcon";
import { AnimatedPaymentsIcon } from "./batch3/AnimatedPaymentsIcon";
import { AnimatedPayrollIcon } from "./batch3/AnimatedPayrollIcon";
import { AnimatedReportsIcon } from "./batch3/AnimatedReportsIcon";
import { AnimatedRolesIcon } from "./batch3/AnimatedRolesIcon";
import { AnimatedSecurityIcon } from "./batch3/AnimatedSecurityIcon";
import { AnimatedSetupIcon } from "./batch3/AnimatedSetupIcon";
import { AnimatedSupportIcon } from "./batch3/AnimatedSupportIcon";
import { AnimatedUsersIcon } from "./batch3/AnimatedUsersIcon";
import { AnimatedAllergenIcon } from "./masters/AnimatedAllergenIcon";
import { AnimatedBloodGroupIcon } from "./masters/AnimatedBloodGroupIcon";
import { AnimatedCityIcon } from "./masters/AnimatedCityIcon";
import { AnimatedGlobeIcon } from "./masters/AnimatedGlobeIcon";
import { AnimatedMapIcon } from "./masters/AnimatedMapIcon";
import { AnimatedProcedureIcon } from "./masters/AnimatedProcedureIcon";
import { AnimatedQualificationIcon } from "./masters/AnimatedQualificationIcon";
import { AnimatedRouteIcon } from "./masters/AnimatedRouteIcon";
import { AnimatedSpecialtyIcon } from "./masters/AnimatedSpecialtyIcon";
import { AnimatedSpecimenIcon } from "./masters/AnimatedSpecimenIcon";
import { AnimatedTagsIcon } from "./masters/AnimatedTagsIcon";
import { AnimatedTaxIcon } from "./masters/AnimatedTaxIcon";
import { AnimatedUomIcon } from "./masters/AnimatedUomIcon";
import { AnimatedAttendanceIcon } from "./modules/AnimatedAttendanceIcon";
import { AnimatedBackupIcon } from "./modules/AnimatedBackupIcon";
import { AnimatedBankIcon } from "./modules/AnimatedBankIcon";
import { AnimatedClinicalNotesIcon } from "./modules/AnimatedClinicalNotesIcon";
import { AnimatedCriticalAlertsIcon } from "./modules/AnimatedCriticalAlertsIcon";
import { AnimatedDeleteRequestsIcon } from "./modules/AnimatedDeleteRequestsIcon";
import { AnimatedExpiryAlertsIcon } from "./modules/AnimatedExpiryAlertsIcon";
import { AnimatedHistoryIcon } from "./modules/AnimatedHistoryIcon";
import { AnimatedHolidaysIcon } from "./modules/AnimatedHolidaysIcon";
import { AnimatedInboxRequestsIcon } from "./modules/AnimatedInboxRequestsIcon";
import { AnimatedInsightsIcon } from "./modules/AnimatedInsightsIcon";
import { AnimatedLanguagesIcon } from "./modules/AnimatedLanguagesIcon";
import { AnimatedLeavesIcon } from "./modules/AnimatedLeavesIcon";
import { AnimatedMedicalCampsIcon } from "./modules/AnimatedMedicalCampsIcon";
import { AnimatedMessagesIcon } from "./modules/AnimatedMessagesIcon";
import { AnimatedNetworkIcon } from "./modules/AnimatedNetworkIcon";
import { AnimatedPaperSizesIcon } from "./modules/AnimatedPaperSizesIcon";
import { AnimatedPdfDocIcon } from "./modules/AnimatedPdfDocIcon";
import { AnimatedPreferencesIcon } from "./modules/AnimatedPreferencesIcon";
import { AnimatedPrinterIcon } from "./modules/AnimatedPrinterIcon";
import { AnimatedReviewsIcon } from "./modules/AnimatedReviewsIcon";
import { AnimatedSignatureIcon } from "./modules/AnimatedSignatureIcon";
import { AnimatedSimulatorIcon } from "./modules/AnimatedSimulatorIcon";
import { AnimatedSpreadsheetIcon } from "./modules/AnimatedSpreadsheetIcon";
import { AnimatedSuppliersIcon } from "./modules/AnimatedSuppliersIcon";
import { AnimatedTemplatesIcon } from "./modules/AnimatedTemplatesIcon";
import { AnimatedTransfersIcon } from "./modules/AnimatedTransfersIcon";
import { AnimatedUploadIcon } from "./modules/AnimatedUploadIcon";
import { AnimatedWorkingHoursIcon } from "./modules/AnimatedWorkingHoursIcon";
import { ELOVIRA_ICON_CATALOG } from "./icon-catalog";
import type {
  AnimatedIconComponent,
  AnimatedIconProps,
  EloviraIconKey,
} from "./icon-types";

export { ELOVIRA_ICON_CATALOG };

/** Central map keyed strictly by canonical Elovira semantic icon keys (79 total). */
export const ELOVIRA_ANIMATED_ICON_REGISTRY: Readonly<
  Record<EloviraIconKey, AnimatedIconComponent>
> = {
  // Batch 1
  patients: AnimatedPatientsIcon,
  doctors: AnimatedDoctorIcon,
  appointments: AnimatedAppointmentIcon,
  encounters: AnimatedEncounterIcon,
  prescriptions: AnimatedPrescriptionIcon,
  medical_records: AnimatedMedicalRecordsIcon,
  masters: AnimatedMastersIcon,
  // Batch 2
  vitals: AnimatedVitalsIcon,
  telehealth: AnimatedTelehealthIcon,
  health_checkup: AnimatedHealthCheckupIcon,
  queue: AnimatedQueueIcon,
  kiosk: AnimatedKioskIcon,
  duty_roster: AnimatedDutyRosterIcon,
  services: AnimatedServicesIcon,
  branches: AnimatedBranchesIcon,
  pharmacy: AnimatedPharmacyIcon,
  inventory: AnimatedInventoryIcon,
  purchase: AnimatedPurchaseIcon,
  lab: AnimatedLabIcon,
  radiology: AnimatedRadiologyIcon,
  // Batch 3
  billing: AnimatedBillingIcon,
  payments: AnimatedPaymentsIcon,
  accounts: AnimatedAccountsIcon,
  expenses: AnimatedExpensesIcon,
  insurance_claims: AnimatedInsuranceClaimsIcon,
  assets: AnimatedAssetsIcon,
  employees: AnimatedEmployeesIcon,
  payroll: AnimatedPayrollIcon,
  users: AnimatedUsersIcon,
  roles: AnimatedRolesIcon,
  security: AnimatedSecurityIcon,
  setup: AnimatedSetupIcon,
  appearance: AnimatedAppearanceIcon,
  notifications: AnimatedNotificationsIcon,
  reports: AnimatedReportsIcon,
  support: AnimatedSupportIcon,
  dashboard: AnimatedDashboardIcon,
  // Masters Submenu Icons (13)
  globe: AnimatedGlobeIcon,
  regions: AnimatedMapIcon,
  cities: AnimatedCityIcon,
  specialties: AnimatedSpecialtyIcon,
  qualifications: AnimatedQualificationIcon,
  allergens: AnimatedAllergenIcon,
  procedures: AnimatedProcedureIcon,
  blood_groups: AnimatedBloodGroupIcon,
  uoms: AnimatedUomIcon,
  routes: AnimatedRouteIcon,
  specimens: AnimatedSpecimenIcon,
  taxes: AnimatedTaxIcon,
  tags: AnimatedTagsIcon,
  // Module & Submenu Icons (29)
  inbox_requests: AnimatedInboxRequestsIcon,
  reviews: AnimatedReviewsIcon,
  clinical_notes: AnimatedClinicalNotesIcon,
  insights: AnimatedInsightsIcon,
  critical_alerts: AnimatedCriticalAlertsIcon,
  medical_camps: AnimatedMedicalCampsIcon,
  templates: AnimatedTemplatesIcon,
  paper_sizes: AnimatedPaperSizesIcon,
  printer: AnimatedPrinterIcon,
  pdf_doc: AnimatedPdfDocIcon,
  spreadsheet: AnimatedSpreadsheetIcon,
  history: AnimatedHistoryIcon,
  upload: AnimatedUploadIcon,
  expiry_alerts: AnimatedExpiryAlertsIcon,
  transfers: AnimatedTransfersIcon,
  suppliers: AnimatedSuppliersIcon,
  signature: AnimatedSignatureIcon,
  bank: AnimatedBankIcon,
  attendance: AnimatedAttendanceIcon,
  leaves: AnimatedLeavesIcon,
  holidays: AnimatedHolidaysIcon,
  working_hours: AnimatedWorkingHoursIcon,
  simulator: AnimatedSimulatorIcon,
  network: AnimatedNetworkIcon,
  messages: AnimatedMessagesIcon,
  delete_requests: AnimatedDeleteRequestsIcon,
  preferences: AnimatedPreferencesIcon,
  languages: AnimatedLanguagesIcon,
  backup: AnimatedBackupIcon,
};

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
