/**
 * @fileoverview Official System RBAC Role & Scope Registry
 * @module modules/iam/constants/system-roles
 * @description
 * Authoritative single source of truth defining the 9 official Elovira system roles,
 * their stable identifiers, default landing routes, canonical seeded accounts, and access scopes.
 * Consumed by database seeders, IAM validators, and automated RBAC verification suites.
 */

export interface OfficialRoleDefinition {
  id: string;
  name: string;
  description: string;
  landingRoute: string;
  seededAccounts: readonly string[];
  permissions: readonly string[];
}

export const OFFICIAL_SYSTEM_ROLES: readonly OfficialRoleDefinition[] = [
  {
    id: 'role_superadmin',
    name: 'SuperAdmin',
    description: 'Unrestricted platform administration across all organizations and modules',
    landingRoute: '/',
    seededAccounts: ['admin@elovira.dev'],
    permissions: ['*'],
  },
  {
    id: 'role_org_admin',
    name: 'Admin',
    description: 'Tenant-scoped organization and clinic administrator',
    landingRoute: '/',
    seededAccounts: ['orgadmin@elovira.dev'],
    permissions: [
      'users:*',
      'teams:*',
      'clinic:*',
      'settings:*',
      'branding:*',
      'localization:*',
      'backup:*',
      'accounting:*',
      'notifications:*',
      'iam:*',
      'security:*',
      'metadata:*',
      'primitives:*',
      'regional:*',
      'documents:*',
      'reporting:*',
      'files:*',
      'audit:read',
    ],
  },
  {
    id: 'role_doctor',
    name: 'Doctor',
    description: 'Licensed clinical physician managing consultations, EHR, diagnoses, and prescriptions',
    landingRoute: '/?view=clinical',
    seededAccounts: ['dr.smith@elovira.dev', 'dr.chen@elovira.dev'],
    permissions: [
      'clinic:doctor-portal:*',
      'clinic:patients:*',
      'clinic:appointments:*',
      'clinic:encounters:*',
      'clinic:ehr:read',
      'clinic:vitals:*',
      'clinic:diagnoses:*',
      'clinic:prescriptions:*',
      'clinic:lab:read',
      'documents:read',
      'documents:generate',
      'documents:print',
      'documents:download',
      'documents:export',
      'documents:templates:read',
      'files:read',
      'files:upload',
    ],
  },
  {
    id: 'role_nurse',
    name: 'Nurse',
    description: 'Clinical nursing staff managing patient intake, vitals, triage queue, and clinical forms',
    landingRoute: '/?view=clinical',
    seededAccounts: ['nurse.sarah@elovira.dev'],
    permissions: [
      'clinic:vitals:*',
      'clinic:patients:*',
      'clinic:queue:*',
      'clinic:forms:*',
      'clinic:documents:*',
      'clinic:appointments:read',
      'clinic:encounters:read',
      'clinic:ehr:read',
      'clinic:lab:read',
      'documents:read',
      'documents:generate',
      'documents:print',
      'documents:download',
      'documents:templates:read',
      'files:read',
      'files:upload',
    ],
  },
  {
    id: 'role_receptionist',
    name: 'Receptionist',
    description: 'Front desk coordinator handling registration, scheduling, queue, invoicing, and consents',
    landingRoute: '/?view=front-desk',
    seededAccounts: ['receptionist@elovira.dev'],
    permissions: [
      'clinic:patients:*',
      'clinic:appointments:*',
      'clinic:queue:*',
      'clinic:invoices:*',
      'clinic:packages:*',
      'clinic:consents:*',
      'clinic:finance:read',
      'clinic:tariffs:read',
      'documents:read',
      'documents:generate',
      'documents:print',
      'documents:download',
      'documents:export',
      'documents:templates:read',
      'files:read',
    ],
  },
  {
    id: 'role_pharmacist',
    name: 'Pharmacist',
    description: 'Medication dispensing and pharmacy inventory specialist',
    landingRoute: '/?view=pharmacy',
    seededAccounts: ['pharmacist@elovira.dev'],
    permissions: [
      'clinic:pharmacy:*',
      'clinic:prescriptions:read',
      'clinic:patients:read',
      'documents:read',
      'documents:generate',
      'documents:print',
      'documents:download',
      'documents:export',
      'documents:templates:read',
    ],
  },
  {
    id: 'role_lab_tech',
    name: 'Lab Technician',
    description: 'Diagnostic laboratory and radiology RIS/PACS operator',
    landingRoute: '/clinical/lab-tests',
    seededAccounts: ['labtech@elovira.dev'],
    permissions: [
      'clinic:lab:*',
      'clinic:radiology:*',
      'clinic:documents:*',
      'clinic:patients:read',
      'documents:read',
      'documents:generate',
      'documents:print',
      'documents:download',
      'documents:templates:read',
      'files:read',
      'files:upload',
    ],
  },
  {
    id: 'role_patient',
    name: 'Patient',
    description: 'Self-service patient portal user with strict record ownership isolation',
    landingRoute: '/patient-dashboard',
    seededAccounts: ['patient@elovira.dev'],
    permissions: [
      'clinic:portal:*',
      'clinic:telehealth:*',
      'clinic:consents:*',
      'own:appointments:read',
      'own:documents:read',
      'own:packages:read',
    ],
  },
  {
    id: 'role_member',
    name: 'Member',
    description: 'Standard authenticated member with self-service profile and workspace read access',
    landingRoute: '/',
    seededAccounts: [],
    permissions: [
      'users:read',
      'tenancy:read',
      'iam:me:read',
      'iam:self:*',
    ],
  },
] as const;

export const SYSTEM_ROLE_ID_SET: ReadonlySet<string> = new Set(
  OFFICIAL_SYSTEM_ROLES.map((r) => r.id),
);

export const OFFICIAL_ROLE_MAP: ReadonlyMap<string, OfficialRoleDefinition> = new Map(
  OFFICIAL_SYSTEM_ROLES.map((r) => [r.id, r]),
);
