/**
 * @fileoverview Bidirectional Permission Taxonomy Alias Table
 * @module common/utils/permission-aliases
 * @description
 * Bridges canonical `domain.resource.action` permissions with existing
 * `domain:resource:action` decorators during incremental IAM modernization.
 */

export const PERMISSION_ALIAS_PAIRS: ReadonlyArray<readonly [canonical: string, legacy: string]> = [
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
  ['clinical.followup.write', 'clinic:followup:write'],
  ['clinical.procedure.read', 'clinic:procedures:read'],
  ['clinical.terminology.read', 'clinic:terminology:read'],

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

const CANONICAL_TO_LEGACY_INDEX = new Map<string, string>();
const LEGACY_TO_CANONICAL_INDEX = new Map<string, string[]>();

for (const [canonical, legacy] of PERMISSION_ALIAS_PAIRS) {
  CANONICAL_TO_LEGACY_INDEX.set(canonical, legacy);
  const existing = LEGACY_TO_CANONICAL_INDEX.get(legacy) || [];
  existing.push(canonical);
  LEGACY_TO_CANONICAL_INDEX.set(legacy, existing);
}

/** Returns token plus direct canonical/legacy aliases without cross-domain expansion. */
export function expandPermissionTokenAliases(token: string): string[] {
  const results = new Set<string>([token]);
  const legacy = CANONICAL_TO_LEGACY_INDEX.get(token);
  if (legacy) results.add(legacy);
  const canonicals = LEGACY_TO_CANONICAL_INDEX.get(token);
  if (canonicals) canonicals.forEach((c) => results.add(c));
  return Array.from(results);
}
