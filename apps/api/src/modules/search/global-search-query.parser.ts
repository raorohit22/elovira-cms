/**
 * @fileoverview Deterministic Query & Operator Parser for Global Search
 * @module modules/search/global-search-query.parser
 * @description
 * Parses structured enterprise operators (`patient:`, `appointment:`, `invoice:`,
 * `doctor:`, `status:`, `branch:`, `type:`, `date:`, `dept:`) and free-text terms
 * without regex backtracking risk or arbitrary expression evaluation.
 */

import type {
  GlobalSearchEntityType,
  ParsedSearchQuery,
  SearchDateRangePreset,
  SearchOperatorKey,
} from '@elovira/contracts';
import type { SearchDateBounds } from './global-search.types';

const SUPPORTED_OPERATORS = new Set<SearchOperatorKey>([
  'patient',
  'appointment',
  'invoice',
  'doctor',
  'status',
  'branch',
  'type',
  'date',
  'dept',
]);

const ENTITY_ALIAS_MAP: Readonly<Record<string, GlobalSearchEntityType>> = {
  patient: 'patient',
  patients: 'patient',
  appointment: 'appointment',
  appointments: 'appointment',
  appt: 'appointment',
  queue: 'queue_token',
  token: 'queue_token',
  encounter: 'encounter',
  encounters: 'encounter',
  assessment: 'assessment',
  assessments: 'assessment',
  prescription: 'prescription',
  prescriptions: 'prescription',
  rx: 'prescription',
  lab: 'lab_order',
  labs: 'lab_order',
  radiology: 'radiology_order',
  imaging: 'radiology_order',
  medicine: 'medicine',
  medicines: 'medicine',
  pharmacy: 'medicine',
  document: 'document',
  documents: 'document',
  doctor: 'practitioner',
  doctors: 'practitioner',
  practitioner: 'practitioner',
  staff: 'staff',
  employee: 'staff',
  employees: 'staff',
  department: 'department',
  dept: 'department',
  branch: 'branch',
  branches: 'branch',
  location: 'branch',
  invoice: 'invoice',
  invoices: 'invoice',
  payment: 'payment',
  payments: 'payment',
  claim: 'insurance_claim',
  claims: 'insurance_claim',
  expense: 'expense',
  expenses: 'expense',
  supplier: 'supplier',
  suppliers: 'supplier',
  po: 'purchase_order',
  camp: 'medical_camp',
  camps: 'medical_camp',
  package: 'service_package',
  packages: 'service_package',
  user: 'user',
  users: 'user',
  role: 'role',
  roles: 'role',
  audit: 'audit_log',
  notification: 'notification',
  notifications: 'notification',
  announcement: 'announcement',
  ticket: 'ticket',
  tickets: 'ticket',
};

/** Tokenizes raw query preserving quoted `key:"value phrase"` tokens safely. */
function tokenizePreservingQuotes(input: string): string[] {
  const tokens: string[] = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < input.length; i += 1) {
    const ch = input[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      continue;
    }
    if (!inQuotes && /\s/.test(ch)) {
      if (current) {
        tokens.push(current);
        current = '';
      }
      continue;
    }
    current += ch;
  }
  if (current) tokens.push(current);
  return tokens;
}

/** Parses search text into validated structured operators and normalized free terms. */
export function parseGlobalSearchQuery(rawInput?: string): ParsedSearchQuery {
  const rawQuery = (rawInput || '').trim();
  if (!rawQuery) {
    return { rawQuery: '', freeQuery: '', freeTerms: [], operators: {} };
  }

  const tokens = tokenizePreservingQuotes(rawQuery);
  const operators: Partial<Record<SearchOperatorKey, string>> = {};
  const freeTerms: string[] = [];

  for (const token of tokens) {
    const colonIdx = token.indexOf(':');
    if (colonIdx > 0) {
      const maybeKey = token.slice(0, colonIdx).toLowerCase() as SearchOperatorKey;
      const val = token.slice(colonIdx + 1).trim();
      if (SUPPORTED_OPERATORS.has(maybeKey)) {
        if (val) {
          operators[maybeKey] = val;
        }
        continue;
      }
    }
    freeTerms.push(token);
  }

  return {
    rawQuery,
    freeQuery: freeTerms.join(' ').trim(),
    freeTerms,
    operators,
  };
}

/** Resolves optional `type:` operator or shortcut operators into constrained entity types. */
export function resolveEntityTypeRestrictions(
  explicitTypes: GlobalSearchEntityType[] | undefined,
  operators: ParsedSearchQuery['operators'],
): Set<GlobalSearchEntityType> | undefined {
  const restricted = new Set<GlobalSearchEntityType>(explicitTypes || []);
  if (operators.type) {
    const mapped = ENTITY_ALIAS_MAP[operators.type.toLowerCase()];
    if (mapped) restricted.add(mapped);
  }
  if (operators.patient && !operators.type) restricted.add('patient');
  if (operators.appointment && !operators.type) restricted.add('appointment');
  if (operators.invoice && !operators.type) restricted.add('invoice');
  if (operators.doctor && !operators.type && restricted.size === 0) {
    restricted.add('practitioner');
    restricted.add('appointment');
  }
  if (operators.branch && !operators.type && restricted.size === 0) {
    for (const branchEntity of [
      'branch', 'appointment', 'queue_token', 'encounter',
      'assessment', 'radiology_order', 'medical_camp', 'practitioner', 'user',
    ] as const) {
      restricted.add(branchEntity);
    }
  }
  if (operators.dept && !operators.type && restricted.size === 0) {
    restricted.add('staff');
    restricted.add('department');
  }
  return restricted.size > 0 ? restricted : undefined;
}

/** Computes UTC date bounds from preset pills, custom ISO strings, or `date:` operator. */
export function resolveSearchDateBounds(
  preset: SearchDateRangePreset | undefined,
  from?: string,
  to?: string,
  dateOperator?: string,
): SearchDateBounds {
  const effectiveToken = (dateOperator || preset || 'all').toLowerCase();
  const now = new Date();
  const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));

  if (effectiveToken === 'today') {
    const end = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000 - 1);
    return { from: startOfToday, to: end };
  }
  if (effectiveToken === 'week') {
    const start = new Date(startOfToday.getTime() - 6 * 24 * 60 * 60 * 1000);
    return { from: start, to: new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000 - 1) };
  }
  if (effectiveToken === 'month') {
    const start = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1));
    return { from: start, to: now };
  }
  if (/^\d{4}-\d{2}-\d{2}$/.test(effectiveToken)) {
    const dayStart = new Date(`${effectiveToken}T00:00:00.000Z`);
    const dayEnd = new Date(`${effectiveToken}T23:59:59.999Z`);
    return Number.isNaN(dayStart.getTime()) ? {} : { from: dayStart, to: dayEnd };
  }

  const bounds: SearchDateBounds = {};
  if (from) {
    const parsedFrom = new Date(from);
    if (!Number.isNaN(parsedFrom.getTime())) bounds.from = parsedFrom;
  }
  if (to) {
    const parsedTo = new Date(to);
    if (!Number.isNaN(parsedTo.getTime())) bounds.to = parsedTo;
  }
  return bounds;
}
