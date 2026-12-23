/**
 * @fileoverview Command Center Helpers, Intent Classifier & Keyboard Target Types
 * @module features/global-search/utils/search-command.utils
 */

import type {
  CommandDefinition,
  GlobalSearchCategory,
  SearchIntentType,
} from '../types/global-search.types';

export const DEFAULT_CATEGORY_COUNTS: Record<GlobalSearchCategory, number> = {
  all: 0,
  patients: 0,
  appointments: 0,
  clinical: 0,
  staff: 0,
  finance: 0,
  administration: 0,
  other: 0,
};

export type FlatOptionTarget =
  | { type: 'query'; value: string }
  | { type: 'href'; value: string }
  | { type: 'command'; command: CommandDefinition };

const ID_PREFIX_REGEX =
  /^(?:(MRN|PAT|APT|ENC|INV|RX|LAB|RAD|ACC|RCPT|PAY|TXN|RFND|RFD|REF|EMP|STF|MD|DOC|EXP|PO|ASM)[-_]|#?TKT\d+|[A-Z]-\d{3,}$)/i;

const COMMAND_CUE_REGEX =
  /^(go\s+to|open|create|new|add|schedule|register|book|generate|manage|switch|change|toggle|lock|upload|view|show|record)\b/i;

/** Classifies input into `id_lookup`, `command`, or `search` immediately for responsive priority ordering. */
export function detectClientSearchIntent(rawInput: string): SearchIntentType {
  const trimmed = rawInput.trim();
  if (!trimmed) return 'search';
  if (trimmed.startsWith('>') || COMMAND_CUE_REGEX.test(trimmed)) return 'command';
  if (!/\s/.test(trimmed) && !trimmed.includes(':') && (ID_PREFIX_REGEX.test(trimmed) || (/^[A-Z0-9]{2,8}(?:-[A-Z0-9]+)+$/i.test(trimmed) && /\d/.test(trimmed)))) {
    return 'id_lookup';
  }
  return 'search';
}

/** Filters authorized Command Palette definitions deterministically by natural query terms & category. */
export function filterCommandDefinitions(
  commands: readonly CommandDefinition[],
  queryText: string,
  category: GlobalSearchCategory,
  limit = 12,
): CommandDefinition[] {
  const normalized = queryText.replace(/^>\s*/, '').replace(/\b\w+:"[^"]*"|\b\w+:\S+/g, '').trim().toLowerCase();
  const words = normalized ? normalized.split(/\s+/).filter(Boolean) : [];

  const scored: Array<{ cmd: CommandDefinition; score: number }> = [];
  for (const cmd of commands) {
    if (category !== 'all' && cmd.category !== category) continue;
    const titleLower = cmd.title.toLowerCase();
    const haystack = `${titleLower} ${cmd.subtitle.toLowerCase()} ${cmd.keywords.toLowerCase()} ${cmd.group}`;
    if (words.length > 0 && !words.every((w) => haystack.includes(w))) continue;

    let score = 100;
    if (normalized && titleLower === normalized) score = 600;
    else if (normalized && titleLower.startsWith(normalized)) score = 450;
    else if (normalized && titleLower.includes(normalized)) score = 300;
    if (cmd.group === 'contextual') score += 120;
    if (cmd.group === 'creation') score += 20;
    scored.push({ cmd, score });
  }

  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, limit).map((s) => s.cmd);
}

/** Merges an autocomplete operator/value token cleanly into the active query string. */
export function mergeOperatorToken(currentQuery: string, token: string): string {
  const trimmed = currentQuery.trimEnd();
  const parts = trimmed.split(/\s+/).filter(Boolean);
  const last = parts[parts.length - 1] || '';

  if (last && !last.includes(':') && token.startsWith(last)) {
    return [...parts.slice(0, -1), token].join(' ');
  }
  if (last.includes(':') && token.startsWith(`${last.split(':')[0]}:`)) {
    return [...parts.slice(0, -1), `${token} `].join(' ');
  }
  return `${trimmed ? `${trimmed} ` : ''}${token}`;
}

export interface CategoryGroupSlice {
  category: Exclude<GlobalSearchCategory, 'all'>;
  totalCount: number;
  displayed: import('../types/global-search.types').SearchResultItem[];
  hiddenCount: number;
  isExpanded: boolean;
}

/** Groups search hits by category ordered by user preferences with deterministic per-group slice caps. */
export function buildOrderedCategoryGroups(
  items: readonly import('../types/global-search.types').SearchResultItem[],
  preferredCategories: ReadonlyArray<Exclude<GlobalSearchCategory, 'all'>>,
  expandedCats: Readonly<Record<string, boolean>>,
): CategoryGroupSlice[] {
  const byCat = new Map<Exclude<GlobalSearchCategory, 'all'>, import('../types/global-search.types').SearchResultItem[]>();
  for (const item of items) {
    const bucket = byCat.get(item.category) || [];
    bucket.push(item);
    byCat.set(item.category, bucket);
  }

  return Array.from(byCat.keys())
    .sort((a, b) => {
      const idxA = preferredCategories.indexOf(a);
      const idxB = preferredCategories.indexOf(b);
      return (idxA === -1 ? 99 : idxA) - (idxB === -1 ? 99 : idxB);
    })
    .map((category) => {
      const allItems = byCat.get(category) || [];
      const isExpanded = Boolean(expandedCats[category]);
      const displayed = isExpanded ? allItems : allItems.slice(0, 4);
      return {
        category,
        totalCount: allItems.length,
        displayed,
        hiddenCount: allItems.length - displayed.length,
        isExpanded,
      };
    });
}
