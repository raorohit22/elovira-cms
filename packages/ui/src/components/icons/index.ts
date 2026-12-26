/**
 * @file index.ts
 * @description Public barrel export for Elovira's proprietary custom animated SVG icon system.
 *
 * @module components/icons
 */

// Batch 1
export { AnimatedPatientsIcon } from "./batch1/AnimatedPatientsIcon";
export { AnimatedDoctorIcon } from "./batch1/AnimatedDoctorIcon";
export { AnimatedAppointmentIcon } from "./batch1/AnimatedAppointmentIcon";
export { AnimatedEncounterIcon } from "./batch1/AnimatedEncounterIcon";
export { AnimatedPrescriptionIcon } from "./batch1/AnimatedPrescriptionIcon";
export { AnimatedMedicalRecordsIcon } from "./batch1/AnimatedMedicalRecordsIcon";
export { AnimatedMastersIcon } from "./batch1/AnimatedMastersIcon";

// Batch 2
export { AnimatedVitalsIcon } from "./batch2/AnimatedVitalsIcon";
export { AnimatedTelehealthIcon } from "./batch2/AnimatedTelehealthIcon";
export { AnimatedHealthCheckupIcon } from "./batch2/AnimatedHealthCheckupIcon";
export { AnimatedQueueIcon } from "./batch2/AnimatedQueueIcon";
export { AnimatedKioskIcon } from "./batch2/AnimatedKioskIcon";
export { AnimatedDutyRosterIcon } from "./batch2/AnimatedDutyRosterIcon";
export { AnimatedServicesIcon } from "./batch2/AnimatedServicesIcon";
export { AnimatedBranchesIcon } from "./batch2/AnimatedBranchesIcon";
export { AnimatedPharmacyIcon } from "./batch2/AnimatedPharmacyIcon";
export { AnimatedInventoryIcon } from "./batch2/AnimatedInventoryIcon";
export { AnimatedPurchaseIcon } from "./batch2/AnimatedPurchaseIcon";
export { AnimatedLabIcon } from "./batch2/AnimatedLabIcon";
export { AnimatedRadiologyIcon } from "./batch2/AnimatedRadiologyIcon";

// Batch 3
export { AnimatedBillingIcon } from "./batch3/AnimatedBillingIcon";
export { AnimatedPaymentsIcon } from "./batch3/AnimatedPaymentsIcon";
export { AnimatedAccountsIcon } from "./batch3/AnimatedAccountsIcon";
export { AnimatedExpensesIcon } from "./batch3/AnimatedExpensesIcon";
export { AnimatedInsuranceClaimsIcon } from "./batch3/AnimatedInsuranceClaimsIcon";
export { AnimatedAssetsIcon } from "./batch3/AnimatedAssetsIcon";
export { AnimatedEmployeesIcon } from "./batch3/AnimatedEmployeesIcon";
export { AnimatedPayrollIcon } from "./batch3/AnimatedPayrollIcon";
export { AnimatedUsersIcon } from "./batch3/AnimatedUsersIcon";
export { AnimatedRolesIcon } from "./batch3/AnimatedRolesIcon";
export { AnimatedSecurityIcon } from "./batch3/AnimatedSecurityIcon";
export { AnimatedSetupIcon } from "./batch3/AnimatedSetupIcon";
export { AnimatedAppearanceIcon } from "./batch3/AnimatedAppearanceIcon";
export { AnimatedNotificationsIcon } from "./batch3/AnimatedNotificationsIcon";
export { AnimatedReportsIcon } from "./batch3/AnimatedReportsIcon";
export { AnimatedSupportIcon } from "./batch3/AnimatedSupportIcon";
export { AnimatedDashboardIcon } from "./batch3/AnimatedDashboardIcon";

// Masters Submenu Domain Icons
export { AnimatedGlobeIcon } from "./masters/AnimatedGlobeIcon";
export { AnimatedMapIcon } from "./masters/AnimatedMapIcon";
export { AnimatedCityIcon } from "./masters/AnimatedCityIcon";
export { AnimatedSpecialtyIcon } from "./masters/AnimatedSpecialtyIcon";
export { AnimatedQualificationIcon } from "./masters/AnimatedQualificationIcon";
export { AnimatedAllergenIcon } from "./masters/AnimatedAllergenIcon";
export { AnimatedProcedureIcon } from "./masters/AnimatedProcedureIcon";
export { AnimatedBloodGroupIcon } from "./masters/AnimatedBloodGroupIcon";
export { AnimatedUomIcon } from "./masters/AnimatedUomIcon";
export { AnimatedRouteIcon } from "./masters/AnimatedRouteIcon";
export { AnimatedSpecimenIcon } from "./masters/AnimatedSpecimenIcon";
export { AnimatedTaxIcon } from "./masters/AnimatedTaxIcon";
export { AnimatedTagsIcon } from "./masters/AnimatedTagsIcon";

export {
  EloviraSvgCanvas,
  EloviraBrandDefs,
  resolveIconPixelSize,
  useIconDefIds,
  type IconDefIds,
} from "./icon-primitives";

export {
  AnimatedIcon,
  ELOVIRA_ANIMATED_ICON_REGISTRY,
  ELOVIRA_ICON_CATALOG,
  hasAnimatedIcon,
  resolveAnimatedIcon,
  type AnimatedIconComponentProps,
} from "./icon-registry";

export {
  ICON_SIZE_PRESETS,
  type AnimatedIconComponent,
  type AnimatedIconProps,
  type Batch1IconKey,
  type Batch2IconKey,
  type Batch3IconKey,
  type MasterDomainIconKey,
  type EloviraIconKey,
  type IconAnimationMode,
  type IconCatalogMeta,
  type IconCategory,
  type IconSizeVariant,
} from "./icon-types";
