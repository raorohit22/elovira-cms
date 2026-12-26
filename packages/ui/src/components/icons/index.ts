/**
 * @file index.ts
 * @description Public barrel export for Elovira's proprietary custom animated SVG icon system.
 *
 * @module components/icons
 */

export { AnimatedPatientsIcon } from "./batch1/AnimatedPatientsIcon";
export { AnimatedDoctorIcon } from "./batch1/AnimatedDoctorIcon";
export { AnimatedAppointmentIcon } from "./batch1/AnimatedAppointmentIcon";
export { AnimatedEncounterIcon } from "./batch1/AnimatedEncounterIcon";
export { AnimatedPrescriptionIcon } from "./batch1/AnimatedPrescriptionIcon";
export { AnimatedMedicalRecordsIcon } from "./batch1/AnimatedMedicalRecordsIcon";
export { AnimatedMastersIcon } from "./batch1/AnimatedMastersIcon";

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
  type EloviraIconKey,
  type IconAnimationMode,
  type IconCatalogMeta,
  type IconSizeVariant,
} from "./icon-types";
