/**
 * @fileoverview Shared Ranking, Authorization Filtering & Parameterized SQL Helpers
 * @module modules/search/global-search-scoring.helper
 */

import type {
  GlobalSearchEntityType,
  SearchMatchTier,
  SearchResultAction,
} from '@elovira/contracts';
import { hasAnyPermission } from '../../common/utils/permission-matcher';
import type { SearchExecutionContext } from './global-search.types';

/** Escapes `%`, `_`, and `\` so PostgreSQL `ILIKE ... ESCAPE '\'` remains literal. */
export function escapeLikePattern(value: string): string {
  return value.replace(/[\\%_]/g, (char) => `\\${char}`);
}

/** Evaluates permission against caller grants and explicit DENY overrides. */
export function hasSearchPermission(
  ctx: SearchExecutionContext,
  requiredPermissions: readonly string[],
): boolean {
  const effectivePerms =
    ctx.isSuperAdmin || ctx.userPermissions.has('*')
      ? new Set<string>([...ctx.userPermissions, '*'])
      : ctx.userPermissions;
  return hasAnyPermission(effectivePerms, requiredPermissions, ctx.deniedPermissions);
}

/** Filters candidate quick actions by caller permissions to never expose unauthorized buttons. */
export function filterAuthorizedActions(
  ctx: SearchExecutionContext,
  actions: readonly SearchResultAction[],
): SearchResultAction[] {
  return actions.filter((action) => {
    if (!action.requiredPermissions || action.requiredPermissions.length === 0) {
      return true;
    }
    return hasSearchPermission(ctx, action.requiredPermissions);
  });
}

/** Checks whether a provider's entityType should run given category and entityType filters. */
export function shouldExecuteEntity(
  ctx: SearchExecutionContext,
  category: Exclude<SearchExecutionContext['category'], 'all'>,
  entityType: GlobalSearchEntityType,
): boolean {
  if (ctx.category !== 'all' && ctx.category !== category) {
    return false;
  }
  if (ctx.entityTypes && !ctx.entityTypes.has(entityType)) {
    return false;
  }
  return true;
}

/** Resolves effective entity search term combining optional operator value with free terms. */
export function resolveEntitySearchTerm(
  ctx: SearchExecutionContext,
  operatorValue?: string,
): string {
  const op = operatorValue?.trim();
  const free = ctx.parsed.freeQuery.trim();
  if (op && free && !free.toLowerCase().includes(op.toLowerCase())) {
    return `${op} ${free}`.trim();
  }
  return op || free || '';
}

/**
 * Appends parameterized multi-word `ILIKE` + optional `pg_trgm` `word_similarity` conditions.
 * Returns `false` if no search term is supplied (provider uses non-text filter conditions).
 */
export function appendTextSearchCondition(
  conditions: string[],
  params: unknown[],
  columns: readonly string[],
  term: string,
  fuzzy: boolean,
  hasPgTrgm: boolean,
): boolean {
  const cleaned = term.trim();
  if (!cleaned) return false;

  const words = cleaned.split(/\s+/).filter(Boolean).slice(0, 5);
  const perWordClauses: string[] = [];

  for (const word of words) {
    const escaped = escapeLikePattern(word);
    params.push(`%${escaped}%`);
    const pIdx = params.length;
    const colChecks = columns.map((col) => `COALESCE(CAST(${col} AS TEXT), '') ILIKE $${pIdx} ESCAPE '\\'`);
    perWordClauses.push(`(${colChecks.join(' OR ')})`);
  }

  const combinedTextExpr = `(${perWordClauses.join(' AND ')})`;

  if (fuzzy && hasPgTrgm && cleaned.length >= 3) {
    params.push(cleaned);
    const fuzzyIdx = params.length;
    const primaryCol = `COALESCE(CAST(${columns[0]} AS TEXT), '')`;
    conditions.push(`(${combinedTextExpr} OR word_similarity($${fuzzyIdx}, ${primaryCol}) >= 0.35)`);
    return true;
  }

  conditions.push(combinedTextExpr);
  return true;
}

/** Appends branch restriction clauses enforcing caller `allowedBranches` and active branch selection. */
export function appendBranchScopeCondition(
  conditions: string[],
  params: unknown[],
  ctx: SearchExecutionContext,
  branchIdColumn: string,
  branchTextColumns?: readonly string[],
): void {
  const restrictedToBranches = !ctx.isSuperAdmin && !ctx.allowedBranches.includes('*');

  if (restrictedToBranches) {
    if (ctx.allowedBranches.length === 0) {
      conditions.push('1 = 0');
      return;
    }
    params.push(ctx.allowedBranches);
    conditions.push(`${branchIdColumn} = ANY($${params.length}::text[])`);
  }

  if (ctx.activeBranchId) {
    params.push(ctx.activeBranchId);
    conditions.push(`${branchIdColumn} = $${params.length}`);
  }

  appendBranchOperatorCondition(conditions, params, ctx, branchIdColumn, branchTextColumns);
}

/** Appends explicit `branch:` operator filtering against branch ID, joined columns, or `cln_branches`. */
export function appendBranchOperatorCondition(
  conditions: string[],
  params: unknown[],
  ctx: SearchExecutionContext,
  branchIdColumn: string,
  branchTextColumns?: readonly string[],
): void {
  if (!ctx.parsed.operators.branch) return;
  const branchTerm = escapeLikePattern(ctx.parsed.operators.branch);
  params.push(ctx.tenantId, `%${branchTerm}%`);
  const tIdx = params.length - 1;
  const pIdx = params.length;
  const branchLookup = `EXISTS (SELECT 1 FROM cln_branches _br WHERE _br.tenant_id = $${tIdx} AND _br.id = ${branchIdColumn} AND (_br.name ILIKE $${pIdx} ESCAPE '\\' OR _br.code ILIKE $${pIdx} ESCAPE '\\'))`;
  const likes = (branchTextColumns || []).map((col) => `${col} ILIKE $${pIdx} ESCAPE '\\'`);
  const extras = likes.length > 0 ? ` OR ${likes.join(' OR ')}` : '';
  conditions.push(`(${branchIdColumn} ILIKE $${pIdx} ESCAPE '\\'${extras} OR ${branchLookup})`);
}

/** Appends upper-cased status filters matching filter chips or `status:` operator. */
export function appendStatusCondition(
  conditions: string[],
  params: unknown[],
  ctx: SearchExecutionContext,
  statusColumn: string,
): void {
  if (ctx.statuses.length === 0) return;
  if (ctx.statuses.length === 1 && !ctx.statuses[0].includes(' ')) {
    params.push(`%${escapeLikePattern(ctx.statuses[0])}%`);
    conditions.push(`UPPER(CAST(${statusColumn} AS TEXT)) ILIKE $${params.length} ESCAPE '\\'`);
    return;
  }
  params.push(ctx.statuses.map((s) => s.toUpperCase()));
  conditions.push(`UPPER(CAST(${statusColumn} AS TEXT)) = ANY($${params.length}::text[])`);
}

/** Appends inclusive timestamp/date window filters when preset or explicit dates exist. */
export function appendDateCondition(
  conditions: string[],
  params: unknown[],
  ctx: SearchExecutionContext,
  dateColumn: string,
): void {
  if (ctx.dateBounds.from) {
    params.push(ctx.dateBounds.from.toISOString());
    conditions.push(`${dateColumn} >= $${params.length}::timestamptz`);
  }
  if (ctx.dateBounds.to) {
    params.push(ctx.dateBounds.to.toISOString());
    conditions.push(`${dateColumn} <= $${params.length}::timestamptz`);
  }
}

export interface RankScoreInput {
  queryText: string;
  primaryTitle: string;
  exactIdentifiers?: Array<string | null | undefined>;
  secondaryFields?: Array<{ field: string; value: string | null | undefined }>;
  updatedAt?: Date | string | null;
  hasOperatorMatch?: boolean;
}

/** Computes deterministic 5-tier relevance score (exact_id > exact_name > prefix > partial > fuzzy). */
export function computeRelevanceRank(input: RankScoreInput): {
  score: number;
  matchTier: SearchMatchTier;
  matchedFields: string[];
} {
  const q = input.queryText.trim().toLowerCase();
  const titleLower = input.primaryTitle.trim().toLowerCase();
  const matchedFields: string[] = [];
  const identifiers = (input.exactIdentifiers || []).filter(Boolean).map((v) => String(v).trim().toLowerCase());

  if (!q) {
    return {
      score: (input.hasOperatorMatch ? 650 : 400) + computeRecencyBonus(input.updatedAt),
      matchTier: 'partial',
      matchedFields: ['filter'],
    };
  }

  let matchTier: SearchMatchTier = 'fuzzy';
  let baseScore = 150;

  if (identifiers.some((id) => id === q)) {
    matchTier = 'exact_id';
    baseScore = 1000;
    matchedFields.push('code');
  } else if (titleLower === q) {
    matchTier = 'exact_name';
    baseScore = 750;
    matchedFields.push('title');
  } else if (identifiers.some((id) => id.startsWith(q)) || titleLower.startsWith(q)) {
    matchTier = 'prefix';
    baseScore = 500;
    matchedFields.push(titleLower.startsWith(q) ? 'title' : 'code');
  } else {
    const terms = q.split(/\s+/).filter(Boolean);
    if (terms.every((t) => titleLower.includes(t)) || titleLower.includes(q)) {
      matchTier = 'partial';
      baseScore = 340;
      matchedFields.push('title');
    }
  }

  for (const item of input.secondaryFields || []) {
    const valLower = item.value ? String(item.value).toLowerCase() : '';
    if (!valLower) continue;
    if (valLower.includes(q) || q.split(/\s+/).some((t) => t.length >= 2 && valLower.includes(t))) {
      matchedFields.push(item.field);
      if (matchTier === 'fuzzy') {
        matchTier = 'partial';
        baseScore = 280;
      }
    }
  }

  const opBonus = input.hasOperatorMatch ? 120 : 0;
  return {
    score: Math.round((baseScore + opBonus + computeRecencyBonus(input.updatedAt)) * 100) / 100,
    matchTier,
    matchedFields: matchedFields.length > 0 ? Array.from(new Set(matchedFields)) : ['fuzzy'],
  };
}

function computeRecencyBonus(updatedAt?: Date | string | null): number {
  if (!updatedAt) return 0;
  const ts = updatedAt instanceof Date ? updatedAt.getTime() : Date.parse(String(updatedAt));
  if (Number.isNaN(ts)) return 0;
  const ageDays = Math.max(0, (Date.now() - ts) / (1000 * 60 * 60 * 24));
  return Math.max(0, Math.round((30 - Math.min(30, ageDays)) * 10) / 10);
}

const PRESERVED_UPPERCASE_TOKENS = new Set(['ID', 'MRN', 'OPD', 'EHR', 'EMR', 'RIS', 'PACS', 'ICU', 'ER', 'MRI', 'CT', 'ECG', 'EEG', 'UPI', 'TPA', 'PDF', 'CSV', 'XLSX', 'PO', 'API', 'IP', 'IAM', 'RBAC', 'GST', 'MD', 'RN', 'USD', 'INR']);

/** Converts snake_case, SCREAMING_SNAKE, colon, or dot tokens into readable clinic labels. */
export function formatHumanLabel(value: string | null | undefined, fallback = ''): string {
  const raw = (value || '').trim();
  if (!raw) return fallback;
  const words = raw.replace(/[:._/-]+/g, ' ').trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return fallback;
  return words.map((w) => (PRESERVED_UPPERCASE_TOKENS.has(w.toUpperCase()) ? w.toUpperCase() : w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())).join(' ');
}

/** Returns true when an identifier is purely an internal technical surrogate key (e.g. `usr_123`, `docbrand_root`). */
export function isInternalSurrogateId(value: string | null | undefined): boolean {
  const raw = (value || '').trim();
  return /^(usr|docbrand|sid|jti|audit|ura|utm|pat|inv|rx|emp|rad|inc|exp|camp|pkg|role)_[a-z0-9_]+$/i.test(raw);
}

/** Formats readable date strings in consistent clinic short format. */
export function formatShortDate(value: Date | string | null | undefined): string {
  if (!value) return '—';
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}
