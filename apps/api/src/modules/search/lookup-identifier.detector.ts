/**
 * @fileoverview Deterministic Identifier Format Detector & Query Intent Classifier
 * @module modules/search/lookup-identifier.detector
 */

import type { GlobalSearchEntityType, SearchIntentType } from '@elovira/contracts';

interface PrefixRule {
  pattern: RegExp;
  entities: readonly GlobalSearchEntityType[];
}

const IDENTIFIER_PREFIX_RULES: readonly PrefixRule[] = [
  { pattern: /^(MRN|PAT)[-_]/i, entities: ['patient'] },
  { pattern: /^APT[-_]/i, entities: ['appointment'] },
  { pattern: /^ENC[-_]/i, entities: ['encounter'] },
  { pattern: /^INV[-_]/i, entities: ['invoice'] },
  { pattern: /^RX[-_]/i, entities: ['prescription'] },
  { pattern: /^LAB(?:[-_]ORD)?[-_]/i, entities: ['lab_order'] },
  { pattern: /^(RAD|ACC)[-_]/i, entities: ['radiology_order'] },
  { pattern: /^(RCPT|PAY)[-_]/i, entities: ['payment', 'transaction'] },
  { pattern: /^TXN[-_]/i, entities: ['transaction', 'payment'] },
  { pattern: /^(RFND|RFD)[-_]/i, entities: ['refund'] },
  { pattern: /^REF[-_]/i, entities: ['referral'] },
  { pattern: /^(EMP|STF)[-_]/i, entities: ['staff'] },
  { pattern: /^(MD|DOC)[-_]/i, entities: ['practitioner'] },
  { pattern: /^EXP[-_]/i, entities: ['expense'] },
  { pattern: /^PO[-_]/i, entities: ['purchase_order'] },
  { pattern: /^ASM[-_]/i, entities: ['assessment'] },
  { pattern: /^#?TKT\d+/i, entities: ['ticket'] },
  { pattern: /^[A-Z]-\d{3,}$/i, entities: ['queue_token'] },
];

const COMMAND_VERBS_REGEX =
  /^(go\s+to|open|create|new|add|schedule|register|book|generate|manage|switch|change|toggle|lock|upload|view|show|record)\b/i;

/**
 * Classifies an identifier-like string into likely target entity types using Elovira's naming formats.
 * Returns candidate entities in priority order; returns `[]` for non-identifier prose queries.
 */
export function detectIdentifierEntities(rawInput: string): GlobalSearchEntityType[] {
  const token = rawInput.trim();
  if (!token || /\s/.test(token) || token.includes(':')) {
    return [];
  }

  for (const rule of IDENTIFIER_PREFIX_RULES) {
    if (rule.pattern.test(token)) {
      return [...rule.entities];
    }
  }

  // Generic uppercase reference code (e.g., `CUSTOM-2026-01` or `#9912`) without whitespace
  if (/^(?:#?\d{4,}|[A-Z0-9]{2,8}(?:-[A-Z0-9]+)+)$/i.test(token) && /\d/.test(token)) {
    return [
      'patient',
      'appointment',
      'invoice',
      'encounter',
      'prescription',
      'lab_order',
      'radiology_order',
      'payment',
      'transaction',
      'refund',
      'referral',
      'practitioner',
      'staff',
      'expense',
      'purchase_order',
      'queue_token',
      'ticket',
    ];
  }

  return [];
}

/**
 * Detects primary user intent (`id_lookup` vs `command` vs `search`) without restricting manual switching.
 */
export function detectSearchIntent(rawInput: string): SearchIntentType {
  const trimmed = rawInput.trim();
  if (!trimmed) return 'search';

  if (trimmed.startsWith('>') || COMMAND_VERBS_REGEX.test(trimmed)) {
    return 'command';
  }

  if (detectIdentifierEntities(trimmed).length > 0) {
    return 'id_lookup';
  }

  return 'search';
}
