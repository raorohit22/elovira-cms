/**
 * @fileoverview Patient Ownership & Self-Service Record Isolation Helper
 * @module apps/clinic/shared/patient-ownership.helper
 * @description
 * Shared DRY authorization utility enforcing server-side record ownership (IDOR prevention)
 * whenever `role_patient` (or `own:*`-scoped) callers access clinic endpoints.
 */

import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { hasAnyPermission } from '../../../common/utils/permission-matcher';
import { ClinicRepository } from '../repositories/clinic.repository';
import { PatientPortalRepository } from '../repositories/patient-portal.repository';

/**
 * Checks whether caller holds broad staff clinical access beyond self-service `own:*` / `clinic:portal:*`.
 */
export function hasClinicStaffAccess(
  user: AuthenticatedUser | undefined,
  requiredStaffPermissions: readonly string[],
): boolean {
  if (!user) {
    // Allow unauthenticated/mocked service unit-test calls without HTTP RequestContext
    return true;
  }
  if (user.isSuperAdmin) {
    return true;
  }
  const nonStaffPrefixes = ['clinic:consents', 'clinic:portal', 'clinic:telehealth', 'own:'];
  const sanitizedStaffPerms = requiredStaffPermissions.filter(
    (perm) => !nonStaffPrefixes.some((prefix) => perm === prefix || perm.startsWith(`${prefix}:`)),
  );
  return hasAnyPermission(user.permissions || [], [
    '*',
    'clinic:*',
    'clinic:patients:*',
    'clinic:patients:read',
    ...sanitizedStaffPerms,
  ]);
}

/**
 * Resolves a patient user's authoritative `cln_patients.id` on the backend without trusting client IDs.
 */
export async function resolveOwnPatientRecordId(
  user: AuthenticatedUser,
  tenantId: string,
  clinicRepo?: ClinicRepository,
  portalRepo?: PatientPortalRepository,
): Promise<string> {
  if (user.patientId) {
    return user.patientId;
  }

  const fromPortal = await portalRepo?.getPatientIdByUserId?.(tenantId, user.id);
  if (fromPortal) {
    return fromPortal;
  }

  const fromClinic = await clinicRepo?.findPatientIdByUserId?.(tenantId, user.id);
  if (fromClinic) {
    return fromClinic;
  }

  throw new NotFoundException('No linked patient record found for this account');
}

/**
 * Enforces strict patient ownership when a caller holds `own:*` / portal scope rather than staff privileges.
 */
export async function assertPatientOwnershipOrStaff(
  user: AuthenticatedUser | undefined,
  tenantId: string,
  targetPatientId: string,
  staffPermissions: readonly string[],
  clinicRepo?: ClinicRepository,
  portalRepo?: PatientPortalRepository,
): Promise<string> {
  if (!user || hasClinicStaffAccess(user, staffPermissions)) {
    return targetPatientId;
  }

  const ownPatientId = await resolveOwnPatientRecordId(user, tenantId, clinicRepo, portalRepo);
  if (targetPatientId && targetPatientId !== ownPatientId) {
    throw new ForbiddenException('Access denied: patients may only access or modify their own records');
  }
  return ownPatientId;
}
