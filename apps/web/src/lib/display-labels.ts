/**
 * @fileoverview Centralized Enterprise Human-Readable Label Formatters
 * @module lib/display-labels
 * @description
 * Eliminates raw machine identifiers, snake_case tokens, SCREAMING_SNAKE_CASE enums,
 * and colon-delimited technical keys across UI tables, badges, logs, filters, and drawers.
 * Authoritative catalog names (such as DB DocumentType definitions) always take precedence.
 */

const PRESERVED_ACRONYMS = new Set([
  'PDF',
  'CSV',
  'XLSX',
  'HTML',
  'JSON',
  'XML',
  'IP',
  'IPv4',
  'IPv6',
  'CIDR',
  'MFA',
  'PIN',
  'OTP',
  'SMS',
  'API',
  'URL',
  'UUID',
  'ID',
  'MRI',
  'CT',
  'ECG',
  'EEG',
  'CBC',
  'OPD',
  'EHR',
  'EMR',
  'RIS',
  'PACS',
  'PHI',
  'IAM',
  'RBAC',
  'ABAC',
  'ReBAC',
  'DAG',
  'GST',
  'GSTIN',
  'CGST',
  'SGST',
  'IGST',
  'TDS',
  'ESI',
  'PF',
  'POS',
  'ISO',
  'ANSI',
  'ICD',
  'MRN',
  'RN',
  'UPI',
  'BMI',
  'BP',
  'UI',
  'SPO2',
]);

const DOCUMENT_ACTION_LABELS: Readonly<Record<string, string>> = {
  preview: 'Print Preview',
  print: 'Browser Print',
  pdf: 'PDF Download',
  render: 'Document Render',
  export_xlsx: 'Excel Export',
  export_csv: 'CSV Export',
  template_change: 'Template Updated',
  settings_change: 'Settings Updated',
};

const DOCUMENT_FORMAT_LABELS: Readonly<Record<string, string>> = {
  html: 'HTML',
  pdf: 'PDF',
  xlsx: 'Excel (XLSX)',
  csv: 'CSV',
  json: 'JSON',
  text: 'Plain Text',
  markdown: 'Markdown',
};

const PAPER_CATEGORY_LABELS: Readonly<Record<string, string>> = {
  iso: 'ISO Standard',
  ansi: 'ANSI / US Standard',
  thermal: 'Thermal Roll',
  label: 'Specimen / Barcode Label',
  custom: 'Custom Size',
};

const SECURITY_ACTION_LABELS: Readonly<Record<string, string>> = {
  'security:ip_blocked': 'IP Blocked',
  'security:ip_allowed': 'IP Allowlisted',
  'security:ip_unblocked': 'IP Unblocked',
  'security:ip_updated': 'IP Rule Updated',
  'security:access_policy_created': 'Conditional Policy Created',
  'security:access_policy_updated': 'Conditional Policy Updated',
  'security:access_policy_deleted': 'Conditional Policy Deleted',
  'security:settings_updated': 'Security Settings Updated',
  'security:detection_rule_updated': 'Detection Rule Updated',
  'security:event_investigated': 'Security Event Triaged',
  'security:user_restricted': 'Account Restricted',
  'security:session_revoked': 'Session Revoked',
  'security:device_trust_updated': 'Device Trust Updated',
  'fast_lock:enabled': 'Fast Lock Enabled',
  'fast_lock:disabled': 'Fast Lock Disabled',
  'fast_lock:manual_lock': 'Screen Locked',
  'fast_lock:auto_lock': 'Auto-Locked (Inactivity)',
  'fast_lock:unlock_success': 'PIN Unlock Succeeded',
  'fast_lock:unlock_failed': 'PIN Unlock Failed',
  'fast_lock:pin_changed': 'PIN Changed',
  'fast_lock:recovery_unlocked': 'Unlocked via Password Recovery',
  'fast_lock:policy_updated': 'Fast Lock Policy Updated',
  suspend: 'Account Suspended',
  deactivate: 'Account Deactivated',
  restore: 'Account Restored',
  unlock: 'Account Unlocked',
  revoke_sessions: 'Active Sessions Revoked',
  force_password_reset: 'Password Reset Required',
};

const SECURITY_EVENT_LABELS: Readonly<Record<string, string>> = {
  login_success: 'Signed In',
  login_failed: 'Failed Login Attempt',
  logout: 'Signed Out',
  ip_blocked_attempt: 'Blocked IP Attempt',
  account_restricted: 'Restricted Account Attempt',
  fast_lock: 'Fast Lock Event',
  device_registered: 'New Device Registered',
  session_revoked: 'Session Revoked',
  suspicious_activity: 'Suspicious Activity',
};

const SECURITY_CLASSIFICATION_LABELS: Readonly<Record<string, string>> = {
  brute_force_ip: 'Repeated Failed Logins per IP',
  multi_account_one_ip: 'Multi-Account IP Spike',
  blocked_ip_probe: 'Blocked IP Probe',
  unrecognized_device: 'Unrecognized Device Login',
  frequent_ip_change: 'Rapid IP Switching',
  off_hours_access: 'Off-Hours Authentication',
};

const SECURITY_SCOPE_LABELS: Readonly<Record<string, string>> = {
  application: 'Entire Application',
  tenant: 'Organization',
  user: 'Specific User',
  branch: 'Clinic Branch',
};

const POLICY_EFFECT_LABELS: Readonly<Record<string, string>> = {
  allow: 'Allow',
  deny: 'Deny',
  require_mfa: 'Require MFA',
};

const DATA_SCOPE_LABELS: Readonly<Record<string, string>> = {
  PLATFORM: 'Platform-Wide',
  TENANT: 'Organization-Wide',
  ALL_BRANCHES: 'All Branches',
  ASSIGNED_BRANCHES: 'Assigned Branches',
  CURRENT_BRANCH: 'Current Branch',
  ASSIGNED_DEPARTMENTS: 'Assigned Departments',
  ASSIGNED_PATIENTS: 'Assigned Patients',
  ASSIGNED_APPOINTMENTS: 'Assigned Appointments',
  CREATED_BY_USER: 'Own Created Records',
  OWN_RECORD: 'Own Record Only',
};

const REBAC_RELATION_LABELS: Readonly<Record<string, string>> = {
  PRIMARY_DOCTOR: 'Primary Doctor',
  CARE_TEAM_NURSE: 'Care Team Nurse',
  ASSIGNED_BRANCH_MGR: 'Assigned Branch Manager',
};

const PAYMENT_METHOD_LABELS: Readonly<Record<string, string>> = {
  cash: 'Cash',
  credit_card: 'Credit Card',
  debit_card: 'Debit Card',
  card: 'Card',
  bank_transfer: 'Bank Transfer',
  wire: 'Wire Transfer',
  insurance: 'Insurance',
  upi: 'UPI',
  cheque: 'Cheque',
  online: 'Online Payment',
};

/** Formats individual underscore/dot/camel words cleanly while preserving clinical acronyms. */
function formatWord(rawWord: string): string {
  const clean = rawWord.trim();
  if (!clean) return '';
  for (const acr of PRESERVED_ACRONYMS) {
    if (acr.toLowerCase() === clean.toLowerCase()) {
      return acr;
    }
  }
  return clean.charAt(0).toUpperCase() + clean.slice(1).toLowerCase();
}

/**
 * Converts any technical slug (`clinical_invoice`, `PENDING_REVIEW`, `security:ip_blocked`,
 * `invoice.created`) into readable Title Case text.
 */
export function formatMachineLabel(raw?: string | null, fallback = '—'): string {
  const trimmed = typeof raw === 'string' ? raw.trim() : '';
  if (!trimmed) return fallback;

  if (trimmed.includes(':')) {
    return trimmed
      .split(':')
      .map((segment) => formatMachineLabel(segment, ''))
      .filter(Boolean)
      .join(' · ');
  }

  return trimmed
    .replace(/[._-]+/g, ' ')
    .replace(/([a-z0-9])([A-Z])/g, '$1 $2')
    .trim()
    .split(/\s+/)
    .map(formatWord)
    .filter(Boolean)
    .join(' ');
}

/** Resolves a document type identifier (`clinical_invoice`) using backend metadata or catalog. */
export function formatDocumentTypeLabel(
  documentType?: string | null,
  documentTypesCatalog?: ReadonlyArray<{ type: string; displayName: string }>,
  authoritativeName?: string | null,
): string {
  if (authoritativeName?.trim()) return authoritativeName.trim();
  const key = (documentType || '').trim();
  if (!key) return 'Document';
  const catalogMatch = documentTypesCatalog?.find((entry) => entry.type === key);
  if (catalogMatch?.displayName) return catalogMatch.displayName;
  return formatMachineLabel(key, 'Document');
}

export function formatDocumentActionLabel(action?: string | null): string {
  const key = (action || '').trim().toLowerCase();
  return DOCUMENT_ACTION_LABELS[key] || formatMachineLabel(action, 'Action');
}

export function formatDocumentFormatLabel(format?: string | null): string {
  const key = (format || '').trim().toLowerCase();
  return DOCUMENT_FORMAT_LABELS[key] || formatMachineLabel(format, 'File').toUpperCase();
}

export function formatPaperCategoryLabel(category?: string | null): string {
  const key = (category || '').trim().toLowerCase();
  return PAPER_CATEGORY_LABELS[key] || formatMachineLabel(category, 'Sheet');
}

export function formatPaperOrientationLabel(orientation?: string | null): string {
  const key = (orientation || '').trim().toLowerCase();
  if (key === 'portrait') return 'Portrait';
  if (key === 'landscape') return 'Landscape';
  return formatMachineLabel(orientation, 'Portrait');
}

export function formatSecurityActionLabel(action?: string | null): string {
  const raw = (action || '').trim();
  if (!raw) return 'Security Event';
  return SECURITY_ACTION_LABELS[raw.toLowerCase()] || formatMachineLabel(raw);
}

export function formatSecurityEventTypeLabel(eventType?: string | null): string {
  const raw = (eventType || '').trim().toLowerCase();
  if (!raw) return 'Activity';
  return SECURITY_EVENT_LABELS[raw] || formatMachineLabel(eventType);
}

export function formatSecurityClassificationLabel(classification?: string | null): string {
  const raw = (classification || '').trim().toLowerCase();
  if (!raw) return 'Security Alert';
  return SECURITY_CLASSIFICATION_LABELS[raw] || formatMachineLabel(classification);
}

export function formatSecurityScopeLabel(scope?: string | null): string {
  const raw = (scope || '').trim().toLowerCase();
  if (!raw) return 'Application';
  return SECURITY_SCOPE_LABELS[raw] || formatMachineLabel(scope);
}

export function formatPolicyEffectLabel(effect?: string | null): string {
  const raw = (effect || '').trim().toLowerCase();
  return POLICY_EFFECT_LABELS[raw] || formatMachineLabel(effect, 'Allow');
}

export function formatDataScopeLabel(scope?: string | null): string {
  const raw = (scope || '').trim().toUpperCase();
  return DATA_SCOPE_LABELS[raw] || formatMachineLabel(scope);
}

export function formatRebacRelationLabel(relation?: string | null): string {
  const raw = (relation || '').trim().toUpperCase();
  return REBAC_RELATION_LABELS[raw] || formatMachineLabel(relation);
}

export function formatPaymentMethodLabel(method?: string | null): string {
  const raw = (method || '').trim().toLowerCase().replace(/[\s-]+/g, '_');
  if (!raw) return 'Cash';
  return PAYMENT_METHOD_LABELS[raw] || formatMachineLabel(method);
}

export function formatCategoryLabel(category?: string | null, fallback = 'General'): string {
  const raw = (category || '').trim();
  if (!raw) return fallback;
  const isMachine = raw.includes('_') || raw === raw.toUpperCase() || raw === raw.toLowerCase();
  return isMachine ? formatMachineLabel(raw, fallback) : raw;
}

export function formatStatusText(status?: string | null, fallback = 'Pending'): string {
  const raw = (status || '').trim();
  if (!raw) return fallback;
  const isMachine = raw.includes('_') || raw.includes(':') || raw === raw.toUpperCase() || raw === raw.toLowerCase();
  return isMachine ? formatMachineLabel(raw, fallback) : raw;
}
