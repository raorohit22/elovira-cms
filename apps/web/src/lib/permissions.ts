/**
 * @fileoverview Centralized Frontend Permission Resolution & Role Utilities
 * @module lib/permissions
 * @description
 * Client-side RBAC evaluation matching backend `permission-matcher.ts` and
 * `permission-aliases.ts`. Supports dual `.` and `:` hierarchical wildcards,
 * canonical <-> legacy alias resolution, explicit DENY overrides, and landing
 * route calculation without crossing namespace boundaries.
 *
 * NOTE: Frontend permission resolution controls UX visibility only;
 * backend guards remain the mandatory security enforcement boundary.
 */

import { useAuthStore, type AuthUser } from '@/store/auth';

export interface PermissionSubject {
  id?: string;
  roles?: readonly string[];
  permissions?: readonly string[];
  deniedPermissions?: readonly string[];
  allowedBranches?: readonly string[];
  allowedDepartments?: readonly string[];
  landingRoute?: string;
  isSuperAdmin?: boolean;
}

export const OFFICIAL_ROLE_LANDING_ROUTES: Readonly<Record<string, string>> = {
  role_superadmin: '/',
  role_org_admin: '/',
  role_doctor: '/?view=clinical',
  role_nurse: '/?view=clinical',
  role_receptionist: '/?view=front-desk',
  role_pharmacist: '/?view=pharmacy',
  role_lab_tech: '/clinical/lab-tests',
  role_patient: '/',
  role_member: '/',
};

const ALIAS_PAIRS: ReadonlyArray<readonly [canonical: string, legacy: string]> = [
  ['patients.patient.read', 'clinic:patients:read'],
  ['patients.patient.list', 'clinic:patients:read'],
  ['patients.patient.create', 'clinic:patients:write'],
  ['patients.patient.update', 'clinic:patients:write'],
  ['patients.patient.delete', 'clinic:patients:delete'],
  ['patients.portal.read', 'clinic:portal:read'],
  ['patients.portal.update', 'clinic:portal:write'],
  ['appointments.appointment.read', 'clinic:appointments:read'],
  ['appointments.appointment.create', 'clinic:appointments:write'],
  ['appointments.appointment.update', 'clinic:appointments:write'],
  ['appointments.appointment.cancel', 'clinic:appointments:write'],
  ['appointments.appointment.assign', 'clinic:appointments:write'],
  ['queue.token.read', 'clinic:queue:read'],
  ['queue.token.create', 'clinic:queue:write'],
  ['queue.token.manage', 'clinic:queue:write'],
  ['queue.token.configure', 'clinic:queue:write'],
  ['clinical.dashboard.read', 'clinic:dashboard:read'],
  ['clinical.practitioner.read', 'clinic:practitioners:read'],
  ['clinical.practitioner.manage', 'clinic:practitioners:write'],
  ['clinical.doctor_portal.read', 'clinic:doctor-portal:read'],
  ['clinical.doctor_portal.write', 'clinic:doctor-portal:write'],
  ['clinical.encounter.read', 'clinic:encounters:read'],
  ['clinical.encounter.create', 'clinic:encounters:write'],
  ['clinical.encounter.update', 'clinic:encounters:write'],
  ['clinical.encounter.sign', 'clinic:encounters:write'],
  ['clinical.encounter.close', 'clinic:encounters:write'],
  ['clinical.encounter.reopen', 'clinic:encounters:write'],
  ['clinical.ehr.read', 'clinic:ehr:read'],
  ['clinical.vitals.read', 'clinic:vitals:read'],
  ['clinical.vitals.write', 'clinic:vitals:write'],
  ['clinical.diagnosis.read', 'clinic:diagnoses:read'],
  ['clinical.diagnosis.write', 'clinic:diagnoses:write'],
  ['clinical.prescription.read', 'clinic:prescriptions:read'],
  ['clinical.prescription.create', 'clinic:prescriptions:write'],
  ['clinical.document.read', 'clinic:documents:read'],
  ['clinical.document.write', 'clinic:documents:write'],
  ['clinical.form.read', 'clinic:forms:read'],
  ['clinical.form.write', 'clinic:forms:write'],
  ['clinical.consent.read', 'clinic:consents:read'],
  ['clinical.consent.write', 'clinic:consents:write'],
  ['clinical.telehealth.read', 'clinic:telehealth:read'],
  ['clinical.telehealth.write', 'clinic:telehealth:write'],
  ['diagnostics.lab.read', 'clinic:lab:read'],
  ['diagnostics.lab.write', 'clinic:lab:write'],
  ['diagnostics.lab.verify', 'clinic:lab:verify'],
  ['diagnostics.radiology.read', 'clinic:radiology:read'],
  ['diagnostics.radiology.write', 'clinic:radiology:write'],
  ['pharmacy.inventory.read', 'clinic:pharmacy:read'],
  ['pharmacy.inventory.write', 'clinic:pharmacy:write'],
  ['billing.invoice.read', 'clinic:invoices:read'],
  ['billing.invoice.create', 'clinic:invoices:write'],
  ['billing.package.read', 'clinic:packages:read'],
  ['billing.package.write', 'clinic:packages:write'],
  ['billing.tariff.read', 'clinic:tariffs:read'],
  ['billing.tariff.write', 'clinic:tariffs:write'],
  ['finance.ledger.read', 'clinic:finance:read'],
  ['finance.ledger.write', 'clinic:finance:write'],
  ['accounting.gl.read', 'accounting:read'],
  ['accounting.gl.write', 'accounting:write'],
  ['organization.tax.read', 'regional:tax:read'],
  ['organization.tax.configure', 'regional:tax:write'],
  ['reports.analytics.read', 'clinic:reports:read'],
  ['hr.staff.read', 'clinic:staff:read'],
  ['hr.staff.write', 'clinic:staff:write'],
  ['organization.branch.read', 'clinic:branches:read'],
  ['organization.branch.configure', 'clinic:branches:write'],
  ['organization.branding.read', 'branding:read'],
  ['organization.branding.configure', 'branding:write'],
  ['organization.settings.read', 'settings:read'],
  ['organization.settings.configure', 'settings:write'],
  ['organization.localization.read', 'localization:read'],
  ['organization.localization.configure', 'localization:write'],
  ['organization.metadata.read', 'metadata:read'],
  ['organization.metadata.manage', 'metadata:manage'],
  ['organization.backup.read', 'backup:read'],
  ['organization.backup.create', 'backup:write'],
  ['security.ip_rule.read', 'security:read'],
  ['security.ip_rule.write', 'security:write'],
  ['security.dashboard.read', 'security:read'],
  ['security.users.read', 'security:read'],
  ['security.activity.read', 'security:read'],
  ['security.ip.read', 'security:read'],
  ['security.ip.block', 'security:write'],
  ['security.ip.unblock', 'security:write'],
  ['security.ip.manage', 'security:write'],
  ['security.network.read', 'security:read'],
  ['security.network.manage', 'security:write'],
  ['security.policy.read', 'security:read'],
  ['security.policy.manage', 'security:write'],
  ['security.devices.read', 'security:read'],
  ['security.devices.manage', 'security:write'],
  ['security.events.read', 'security:read'],
  ['security.investigation.manage', 'security:write'],
  ['security.accounts.suspend', 'security:write'],
  ['security.accounts.restore', 'security:write'],
  ['security.sessions.revoke', 'security:write'],
  ['security.audit.read', 'security:read'],
  ['scheduling.job.read', 'scheduling:read'],
  ['scheduling.job.write', 'scheduling:write'],
  ['scheduling.background_job.read', 'jobs:read'],
  ['scheduling.background_job.write', 'jobs:write'],
  ['files.asset.read', 'files:read'],
  ['files.asset.upload', 'files:upload'],
  ['reports.definition.read', 'reporting:read'],
  ['reports.definition.write', 'reporting:write'],
  ['documents.document.read', 'documents:read'],
  ['documents.document.generate', 'documents:generate'],
  ['documents.document.write', 'documents:write'],
  ['documents.document.print', 'documents:print'],
  ['documents.document.download', 'documents:download'],
  ['documents.document.export', 'documents:export'],
  ['documents.document.submit', 'documents:submit'],
  ['documents.document.cancel', 'documents:cancel'],
  ['documents.document.amend', 'documents:amend'],
  ['documents.template.read', 'documents:templates:read'],
  ['documents.template.create', 'documents:templates:create'],
  ['documents.template.update', 'documents:templates:update'],
  ['documents.template.delete', 'documents:templates:delete'],
  ['documents.settings.read', 'documents:settings:read'],
  ['documents.settings.update', 'documents:settings:update'],
  ['documents.audit.read', 'documents:audit:read'],
  ['primitives.spatial.read', 'primitives:read'],
  ['primitives.spatial.write', 'primitives:write'],
  ['notifications.template.read', 'notifications:read'],
  ['notifications.template.manage', 'notifications:manage'],
  ['notifications.dispatch.send', 'notifications:write'],
  ['clinic.notifications.write', 'clinic:notifications:write'],
  ['notifications.inbox.read', 'notifications:inbox:read'],
  ['notifications.inbox.manage', 'notifications:inbox:manage'],
  ['notifications.preferences.manage', 'notifications:preferences:write'],
  ['notifications.rules.read', 'notifications:rules:read'],
  ['notifications.rules.manage', 'notifications:rules:manage'],
  ['notifications.delivery.retry', 'notifications:delivery:retry'],
  ['workspace.productivity.write', 'clinic:workspace:write'],
  ['masters.registry.read', 'reference-data:read'],
  ['masters.registry.manage', 'reference-data:write'],
  ['iam.user.read', 'users:read'],
  ['iam.user.write', 'users:write'],
  ['iam.role.read', 'iam:roles:read'],
  ['iam.role.create', 'iam:roles:create'],
  ['iam.role.write', 'iam:roles:write'],
  ['iam.role.assign', 'iam:users:assign-role'],
  ['iam.permission.read', 'iam:read'],
  ['iam.permission.manage', 'iam:manage'],
  ['iam.api_key.read', 'iam:api-keys:read'],
  ['iam.api_key.write', 'iam:api-keys:write'],
  ['iam.audit.read', 'audit:read'],
  ['iam.self.read', 'iam:self:read'],
  ['iam.self.write', 'iam:self:write'],
  ['platform.tenant.read', 'tenancy:read'],
  ['platform.tenant.create', 'tenancy:create'],
  ['platform.tenant.impersonate', 'iam:impersonate'],
];

const C2L = new Map<string, string>();
const L2C = new Map<string, string[]>();
for (const [c, l] of ALIAS_PAIRS) {
  C2L.set(c, l);
  const arr = L2C.get(l) || [];
  arr.push(c);
  L2C.set(l, arr);
}

/** Expands canonical/legacy pairs for seamless dual taxonomy authorization. */
export function expandPermissionAliases(token: string): string[] {
  const out = new Set<string>([token]);
  const legacy = C2L.get(token);
  if (legacy) out.add(legacy);
  const canonicals = L2C.get(token);
  if (canonicals) canonicals.forEach((c) => out.add(c));
  return Array.from(out);
}

function matchesSinglePattern(granted: ReadonlySet<string>, candidate: string): boolean {
  if (granted.has(candidate)) return true;
  const delim = candidate.includes('.') && !candidate.includes(':') ? '.' : ':';
  const parts = candidate.split(delim);
  for (let i = parts.length - 1; i >= 1; i -= 1) {
    if (granted.has(`${parts.slice(0, i).join(delim)}${delim}*`)) {
      return true;
    }
  }
  return false;
}

/** Checks whether explicit user DENY overrides block a permission requirement. */
export function isExplicitlyDenied(
  deniedPermissions: Iterable<string> | ReadonlySet<string> | undefined,
  requiredPermission: string,
): boolean {
  if (!deniedPermissions || !requiredPermission) return false;
  const denied =
    deniedPermissions instanceof Set ? deniedPermissions : new Set(deniedPermissions);
  if (denied.size === 0) return false;
  return expandPermissionAliases(requiredPermission).some((c) => matchesSinglePattern(denied, c));
}

function resolveSubject(user?: PermissionSubject | null): PermissionSubject | null {
  return user !== undefined ? user : useAuthStore.getState().user;
}

/** Matches canonical or legacy permissions with `*`, hierarchical wildcards, and alias mapping. */
export function matchesPermissionPattern(
  grantedPermissions: Iterable<string> | ReadonlySet<string>,
  requiredPermission: string,
  deniedPermissions?: Iterable<string> | ReadonlySet<string>,
): boolean {
  if (!requiredPermission) return false;
  if (isExplicitlyDenied(deniedPermissions, requiredPermission)) return false;
  const granted =
    grantedPermissions instanceof Set ? grantedPermissions : new Set(grantedPermissions);
  if (granted.has('*')) return true;
  return expandPermissionAliases(requiredPermission).some((c) => matchesSinglePattern(granted, c));
}

/** Checks whether the user holds a single effective permission (DENY overrides ALLOW). */
export function hasPermission(permission: string, user?: PermissionSubject | null): boolean {
  const subject = resolveSubject(user);
  if (!subject) return false;
  if (subject.isSuperAdmin) return true;
  return matchesPermissionPattern(subject.permissions || [], permission, subject.deniedPermissions);
}

/** Checks whether the user satisfies AT LEAST ONE listed permission. */
export function hasAnyPermission(
  permissions: readonly string[],
  user?: PermissionSubject | null,
): boolean {
  if (!permissions || permissions.length === 0) return false;
  const subject = resolveSubject(user);
  if (!subject) return false;
  if (subject.isSuperAdmin) return true;
  const grantedSet = new Set(subject.permissions || []);
  return permissions.some((p) =>
    matchesPermissionPattern(grantedSet, p, subject.deniedPermissions),
  );
}

/** Checks whether the user satisfies EVERY listed permission. */
export function hasAllPermissions(
  permissions: readonly string[],
  user?: PermissionSubject | null,
): boolean {
  if (!permissions || permissions.length === 0) return false;
  const subject = resolveSubject(user);
  if (!subject) return false;
  if (subject.isSuperAdmin) return true;
  const grantedSet = new Set(subject.permissions || []);
  return permissions.every((p) =>
    matchesPermissionPattern(grantedSet, p, subject.deniedPermissions),
  );
}

/** Checks whether the user holds a given role identifier. */
export function hasRole(role: string, user?: PermissionSubject | null): boolean {
  const subject = resolveSubject(user);
  return Boolean(subject && role && (subject.roles || []).includes(role));
}

/** Checks whether the user holds ANY of the given role identifiers. */
export function hasAnyRole(roles: readonly string[], user?: PermissionSubject | null): boolean {
  if (!roles || roles.length === 0) return false;
  const subject = resolveSubject(user);
  if (!subject) return false;
  const userRoles = subject.roles || [];
  return roles.some((role) => userRoles.includes(role));
}

/** Resolves effective landing route using backend dynamic profile first, then system role defaults. */
export function resolveUserLandingRoute(user: PermissionSubject | null | undefined): string {
  if (!user) return '/login';
  if (user.landingRoute && user.landingRoute !== '/') {
    return user.landingRoute;
  }
  for (const role of user.roles || []) {
    const mapped = OFFICIAL_ROLE_LANDING_ROUTES[role];
    if (mapped && mapped !== '/') return mapped;
  }
  return user.landingRoute || '/';
}

/** Typed convenience accessor including SuperAdmin wildcard. */
export function getEffectivePermissions(user: AuthUser | null | undefined): readonly string[] {
  if (!user) return [];
  if (user.isSuperAdmin && !user.permissions.includes('*')) {
    return ['*', ...user.permissions];
  }
  return user.permissions;
}
