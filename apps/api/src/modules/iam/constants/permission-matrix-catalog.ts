/**
 * @fileoverview Canonical Permission Matrix Catalog & Bidirectional Mapper
 * @module modules/iam/constants/permission-matrix-catalog
 * @description
 * Authoritative mapping between the UI Role Permission Matrix sections/modules
 * and the real backend/frontend `:read` / `:write` / `:verify` / `:delete` permission grants
 * enforced by `RbacGuard`, controllers, and `NAVIGATION_REGISTRY`.
 */

export interface PermissionMatrixModuleSpec {
  id: string;
  module: string;
  readPermissions: readonly string[];
  writePermissions?: readonly string[];
  deletePermissions?: readonly string[];
}

export interface PermissionMatrixSectionSpec {
  id: string;
  title: string;
  modules: readonly PermissionMatrixModuleSpec[];
}

export interface MatrixModuleRowState {
  id: string;
  module: string;
  create: boolean;
  edit: boolean;
  delete: boolean;
  view: boolean;
}

export interface MatrixSectionState {
  id: string;
  title: string;
  modules: MatrixModuleRowState[];
}

export const PERMISSION_MATRIX_CATALOG: readonly PermissionMatrixSectionSpec[] = [
  {
    id: 'clinical',
    title: 'Clinical Operations',
    modules: [
      { id: 'patients', module: 'Patients Directory & Chart', readPermissions: ['clinic:patients:read'], writePermissions: ['clinic:patients:write'], deletePermissions: ['clinic:patients:delete', 'clinic:patients:write'] },
      { id: 'appointments', module: 'Appointments & Calendar', readPermissions: ['clinic:appointments:read'], writePermissions: ['clinic:appointments:write'] },
      { id: 'queue', module: 'OPD Queue Management', readPermissions: ['clinic:queue:read'], writePermissions: ['clinic:queue:write'] },
      { id: 'practitioners', module: 'Doctors & Practitioners', readPermissions: ['clinic:practitioners:read'], writePermissions: ['clinic:practitioners:write'] },
      { id: 'doctor_portal', module: 'Doctor Workstation', readPermissions: ['clinic:doctor-portal:read'], writePermissions: ['clinic:doctor-portal:write'] },
      { id: 'encounters', module: 'Encounters, Assessments & CDS', readPermissions: ['clinic:encounters:read'], writePermissions: ['clinic:encounters:write'] },
      { id: 'ehr', module: 'Electronic Health Records (EHR)', readPermissions: ['clinic:ehr:read'] },
      { id: 'vitals', module: 'Vitals & Nursing Care', readPermissions: ['clinic:vitals:read'], writePermissions: ['clinic:vitals:write'] },
      { id: 'diagnoses', module: 'Diagnoses (ICD-10)', readPermissions: ['clinic:diagnoses:read'], writePermissions: ['clinic:diagnoses:write'] },
      { id: 'prescriptions', module: 'Prescriptions (Rx)', readPermissions: ['clinic:prescriptions:read'], writePermissions: ['clinic:prescriptions:write'] },
      { id: 'documents', module: 'Clinical Documents', readPermissions: ['clinic:documents:read'], writePermissions: ['clinic:documents:write'] },
      { id: 'forms', module: 'Clinical Forms', readPermissions: ['clinic:forms:read'], writePermissions: ['clinic:forms:write'] },
      { id: 'consents', module: 'Patient Consents', readPermissions: ['clinic:consents:read'], writePermissions: ['clinic:consents:write'] },
    ],
  },
  {
    id: 'diagnostics_pharmacy',
    title: 'Diagnostics, Pharmacy & Telehealth',
    modules: [
      { id: 'laboratory', module: 'Laboratory Tests & Orders', readPermissions: ['clinic:lab:read'], writePermissions: ['clinic:lab:write'], deletePermissions: ['clinic:lab:verify', 'clinic:lab:write'] },
      { id: 'radiology', module: 'Radiology & PACS (RIS)', readPermissions: ['clinic:radiology:read'], writePermissions: ['clinic:radiology:write'] },
      { id: 'pharmacy', module: 'Pharmacy & Dispensary', readPermissions: ['clinic:pharmacy:read', 'clinic:prescriptions:read'], writePermissions: ['clinic:pharmacy:write'] },
      { id: 'telehealth', module: 'Online Consultations (Telehealth)', readPermissions: ['clinic:telehealth:read'], writePermissions: ['clinic:telehealth:write'] },
      { id: 'portal', module: 'Patient Portal Self-Service', readPermissions: ['clinic:portal:read'], writePermissions: ['clinic:portal:write'] },
    ],
  },
  {
    id: 'finance_hrm',
    title: 'Billing, Finance & HRM',
    modules: [
      { id: 'invoices', module: 'Invoices & Front-Desk Billing', readPermissions: ['clinic:invoices:read'], writePermissions: ['clinic:invoices:write'] },
      { id: 'packages', module: 'Service Packages', readPermissions: ['clinic:packages:read'], writePermissions: ['clinic:packages:write'] },
      { id: 'tariffs', module: 'Services & Tariffs', readPermissions: ['clinic:tariffs:read'], writePermissions: ['clinic:tariffs:write'] },
      { id: 'finance', module: 'Finance, Income & Claims', readPermissions: ['clinic:finance:read'], writePermissions: ['clinic:finance:write'] },
      { id: 'accounting', module: 'Accounting & General Ledger', readPermissions: ['accounting:read'], writePermissions: ['accounting:write'] },
      { id: 'regional_tax', module: 'Tax Rates (GST) & Regional', readPermissions: ['regional:tax:read'], writePermissions: ['regional:tax:write'] },
      { id: 'staff', module: 'HRM, Staff, Leaves & Payroll', readPermissions: ['clinic:staff:read'], writePermissions: ['clinic:staff:write'] },
      { id: 'branches', module: 'Clinic Branches & Locations', readPermissions: ['clinic:branches:read'], writePermissions: ['clinic:branches:write'] },
      { id: 'dashboard_reports', module: 'Admin Dashboard & Reports', readPermissions: ['clinic:dashboard:read', 'clinic:reports:read'], writePermissions: ['clinic:dashboard:read', 'clinic:reports:read'] },
    ],
  },
  {
    id: 'administration',
    title: 'Administration, Users & System',
    modules: [
      { id: 'users', module: 'User Accounts & Staff Access', readPermissions: ['users:read'], writePermissions: ['users:write'] },
      { id: 'iam_roles', module: 'Roles & Permissions (IAM)', readPermissions: ['iam:roles:read'], writePermissions: ['iam:roles:create', 'iam:roles:write', 'iam:users:assign-role'] },
      { id: 'branding', module: 'Organization Branding', readPermissions: ['branding:read'], writePermissions: ['branding:write'] },
      { id: 'documents_engine', module: 'Documents, Templates, Print & Export', readPermissions: ['documents:read', 'documents:templates:read', 'documents:settings:read'], writePermissions: ['documents:generate', 'documents:print', 'documents:download', 'documents:export', 'documents:templates:create', 'documents:templates:update', 'documents:settings:update'], deletePermissions: ['documents:templates:delete'] },
      { id: 'settings', module: 'System Settings & Notifications', readPermissions: ['settings:read', 'notifications:read', 'notifications:rules:read'], writePermissions: ['settings:write', 'notifications:write', 'notifications:manage', 'notifications:rules:manage', 'notifications:delivery:retry', 'clinic:notifications:write'] },
      { id: 'localization', module: 'Localization & Languages', readPermissions: ['localization:read'], writePermissions: ['localization:write'] },
      { id: 'metadata', module: 'Custom Fields & Metadata', readPermissions: ['metadata:read'], writePermissions: ['metadata:write'] },
      { id: 'backup', module: 'System & Database Backups', readPermissions: ['backup:read'], writePermissions: ['backup:write'] },
      { id: 'security_ip', module: 'Security Center: IP Access & Networks', readPermissions: ['security:read'], writePermissions: ['security:write'] },
      { id: 'security_ops', module: 'Security Center: Devices, Threats & Account Locks', readPermissions: ['security:read'], writePermissions: ['security:write'] },
      { id: 'audit_support', module: 'Audit Logs & Support Desk', readPermissions: ['audit:read'], writePermissions: ['clinic:support:write'] },
    ],
  },
];

function satisfiesPermissionToken(activePerms: ReadonlySet<string>, token: string): boolean {
  if (activePerms.has('*') || activePerms.has(token)) {
    return true;
  }
  const parts = token.split(':');
  for (let i = parts.length - 1; i >= 1; i -= 1) {
    if (activePerms.has(`${parts.slice(0, i).join(':')}:*`)) {
      return true;
    }
  }
  return false;
}

/**
 * Evaluates a stored list of canonical permission grants into the 4-section UI permission matrix.
 */
export function buildPermissionMatrixFromGrants(grantedPermissions: readonly string[]): MatrixSectionState[] {
  const activePerms = new Set(grantedPermissions);

  return PERMISSION_MATRIX_CATALOG.map((section) => ({
    id: section.id,
    title: section.title,
    modules: section.modules.map((mod) => {
      const hasRead = mod.readPermissions.every((p) => satisfiesPermissionToken(activePerms, p));
      const writeTargets = mod.writePermissions ?? [];
      const hasWrite = writeTargets.length > 0 && writeTargets.every((p) => satisfiesPermissionToken(activePerms, p));
      const deleteTargets = mod.deletePermissions ?? writeTargets;
      const hasDelete = deleteTargets.length > 0 && deleteTargets.every((p) => satisfiesPermissionToken(activePerms, p));

      return {
        id: mod.id,
        module: mod.module,
        view: hasRead,
        create: hasWrite,
        edit: hasWrite,
        delete: hasDelete,
      };
    }),
  }));
}

/**
 * Converts checked UI permission matrix rows back into canonical deduplicated permission strings.
 */
export function extractCanonicalPermissionsFromMatrix(sections: readonly MatrixSectionState[]): string[] {
  const modById = new Map<string, PermissionMatrixModuleSpec>();
  for (const section of PERMISSION_MATRIX_CATALOG) {
    for (const mod of section.modules) {
      modById.set(mod.id, mod);
    }
  }

  const collected = new Set<string>();
  for (const section of sections || []) {
    for (const row of section.modules || []) {
      const spec = modById.get(row.id);
      if (spec) {
        if (row.view || row.create || row.edit || row.delete) {
          spec.readPermissions.forEach((p) => collected.add(p));
        }
        if ((row.create || row.edit) && spec.writePermissions) {
          spec.writePermissions.forEach((p) => collected.add(p));
        }
        if (row.delete) {
          const delPerms = spec.deletePermissions ?? spec.writePermissions ?? [];
          delPerms.forEach((p) => collected.add(p));
        }
      } else {
        // Fallback for custom matrix entries outside static catalog
        if (row.view) collected.add(`${section.id}:${row.id}:read`);
        if (row.create || row.edit || row.delete) collected.add(`${section.id}:${row.id}:write`);
      }
    }
  }

  return Array.from(collected);
}
