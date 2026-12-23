/**
 * @fileoverview Enterprise Global Search Orchestration Service
 * @module modules/search/global-search.service
 */

import { Injectable, Logger, OnModuleInit, Optional } from '@nestjs/common';
import type {
  GlobalSearchCategory,
  GlobalSearchEntityType,
  GlobalSearchResponse,
  RecentSearchContextResponse,
  RecordSearchVisitPayload,
  SaveRecentSearchPayload,
  SearchResultItem,
  SearchSuggestionsResponse,
} from '@elovira/contracts';
import { RequestContext } from '../../common/context/request-context';
import { AuthenticatedUser } from '../../common/types/auth.types';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { GlobalSearchQueryDto } from './dtos/global-search-query.dto';
import { buildFullSearchContext, buildLightweightSearchContext } from './global-search-context.helper';
import { parseGlobalSearchQuery } from './global-search-query.parser';
import { buildNonPhiSearchSuggestions } from './global-search-suggestions.helper';
import type { GlobalSearchProvider, SearchExecutionContext } from './global-search.types';
import { detectSearchIntent } from './lookup-identifier.detector';
import { AdminSearchProvider } from './providers/search-admin.provider';
import { ClinicalSearchProvider } from './providers/search-clinical.provider';
import { ClinicalRecordsSearchProvider } from './providers/search-clinical-records.provider';
import { DiagnosticsPharmacySearchProvider } from './providers/search-diagnostics-pharmacy.provider';
import { DirectorySearchProvider } from './providers/search-directory.provider';
import { ExtendedOpsSearchProvider } from './providers/search-extended-ops.provider';
import { FinanceSearchProvider } from './providers/search-finance.provider';
import { OperationsCommsSearchProvider } from './providers/search-operations-comms.provider';
import { ProcurementHrmSearchProvider } from './providers/search-procurement-hrm.provider';
import { SchedulingSearchProvider } from './providers/search-scheduling.provider';
import { SearchHistoryRepository } from './repositories/search-history.repository';
import { UniversalLookupService } from './universal-lookup.service';

const PROVIDER_TIMEOUT_MS = 1200;

function createEmptyCategoryCounts(): Record<GlobalSearchCategory, number> {
  return {
    all: 0,
    patients: 0,
    appointments: 0,
    clinical: 0,
    staff: 0,
    finance: 0,
    administration: 0,
    other: 0,
  };
}

function executeWithTimeout<T>(work: Promise<T>, timeoutMs: number): Promise<T> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  return new Promise<T>((resolve, reject) => {
    timer = setTimeout(() => reject(new Error('Provider search timeout')), timeoutMs);
    work.then(
      (res) => resolve(res),
      (err) => reject(err),
    );
  }).finally(() => {
    if (timer) clearTimeout(timer);
  });
}

@Injectable()
export class GlobalSearchService implements OnModuleInit {
  private readonly logger = new Logger(GlobalSearchService.name);
  private readonly providers: GlobalSearchProvider[];
  private hasPgTrgm = false;

  constructor(
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() private readonly historyRepo?: SearchHistoryRepository,
    @Optional() directoryProvider?: DirectorySearchProvider,
    @Optional() schedulingProvider?: SchedulingSearchProvider,
    @Optional() clinicalProvider?: ClinicalSearchProvider,
    @Optional() diagnosticsProvider?: DiagnosticsPharmacySearchProvider,
    @Optional() financeProvider?: FinanceSearchProvider,
    @Optional() procurementHrmProvider?: ProcurementHrmSearchProvider,
    @Optional() adminProvider?: AdminSearchProvider,
    @Optional() opsProvider?: OperationsCommsSearchProvider,
    @Optional() clinicalRecordsProvider?: ClinicalRecordsSearchProvider,
    @Optional() extendedOpsProvider?: ExtendedOpsSearchProvider,
    @Optional() private readonly lookupService?: UniversalLookupService,
  ) {
    const candidateProviders: Array<GlobalSearchProvider | undefined> = [
      directoryProvider,
      schedulingProvider,
      clinicalProvider,
      diagnosticsProvider,
      financeProvider,
      procurementHrmProvider,
      adminProvider,
      opsProvider,
      clinicalRecordsProvider,
      extendedOpsProvider,
    ];
    this.providers = candidateProviders.filter((p): p is GlobalSearchProvider => Boolean(p));
  }

  async onModuleInit(): Promise<void> {
    if (!this.dbService?.getPool?.()) return;
    try {
      const res = await this.dbService.query<{ enabled: boolean }>(
        `SELECT EXISTS(SELECT 1 FROM pg_extension WHERE extname = 'pg_trgm') AS enabled`,
      );
      this.hasPgTrgm = Boolean(res.rows[0]?.enabled);
    } catch {
      this.hasPgTrgm = false;
    }
  }

  async globalSearch(
    user: AuthenticatedUser,
    query: GlobalSearchQueryDto,
  ): Promise<GlobalSearchResponse> {
    const startMs = Date.now();
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    const parsed = parseGlobalSearchQuery(query.q);
    const intent = detectSearchIntent(parsed.rawQuery);
    const hasFilterCriteria = Boolean(
      parsed.freeQuery ||
        Object.keys(parsed.operators).length > 0 ||
        query.statuses?.length ||
        query.entityTypes?.length ||
        (query.dateRange && query.dateRange !== 'all') ||
        query.from ||
        query.to ||
        query.practitionerId ||
        query.departmentId,
    );

    if (!hasFilterCriteria) {
      return this.emptyResponse(parsed, startMs);
    }

    const ctx = await buildFullSearchContext(
      this.dbService,
      tenantId,
      user,
      query,
      parsed,
      this.hasPgTrgm,
    );

    if (!this.dbService?.getPool?.() || this.providers.length === 0) {
      return this.emptyResponse(parsed, startMs);
    }

    const activeProviders = this.providers.filter((provider) =>
      this.providerMatchesScope(provider, ctx),
    );
    const [lookupResult, settled] = await Promise.all([
      intent === 'id_lookup' && this.lookupService
        ? this.lookupService.lookupByIdentifier(user, parsed.rawQuery).catch(() => null)
        : Promise.resolve(null),
      Promise.allSettled(
        activeProviders.map((provider) =>
          executeWithTimeout(provider.search(ctx), PROVIDER_TIMEOUT_MS),
        ),
      ),
    ]);

    const partialFailures: string[] = [];
    const merged: SearchResultItem[] = [];
    const seenKeys = new Set<string>();

    if (lookupResult?.exactMatch) {
      for (const candidate of lookupResult.candidates) {
        const key = `${candidate.entityType}:${candidate.id}`;
        seenKeys.add(key);
        merged.push(candidate);
      }
    }

    settled.forEach((outcome, index) => {
      const providerKey = activeProviders[index].providerKey;
      if (outcome.status === 'fulfilled') {
        for (const item of outcome.value) {
          const key = `${item.entityType}:${item.id}`;
          if (!seenKeys.has(key)) {
            seenKeys.add(key);
            merged.push(item);
          }
        }
      } else {
        partialFailures.push(providerKey);
        this.logger.warn(
          `[GlobalSearch] Provider '${providerKey}' failed: ${(outcome.reason as Error)?.message || 'unknown'}`,
        );
      }
    });

    merged.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      const tA = a.updatedAt ? Date.parse(a.updatedAt) : 0;
      const tB = b.updatedAt ? Date.parse(b.updatedAt) : 0;
      return tB - tA;
    });

    const categoryCounts = createEmptyCategoryCounts();
    const entityCounts: Partial<Record<GlobalSearchEntityType, number>> = {};
    for (const item of merged) {
      categoryCounts.all += 1;
      categoryCounts[item.category] += 1;
      entityCounts[item.entityType] = (entityCounts[item.entityType] || 0) + 1;
    }

    const maxTotal = query.limit ?? 40;
    return {
      query: parsed.rawQuery,
      intent,
      parsed,
      total: merged.length,
      timingMs: Date.now() - startMs,
      truncated: merged.length > maxTotal,
      partialFailures,
      categoryCounts,
      entityCounts,
      results: merged.slice(0, maxTotal),
    };
  }

  async getSuggestions(
    user: AuthenticatedUser,
    rawQuery?: string,
  ): Promise<SearchSuggestionsResponse> {
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    const ctx = buildLightweightSearchContext(tenantId, user, this.hasPgTrgm);
    const suggestions = await buildNonPhiSearchSuggestions(this.dbService, ctx, rawQuery);
    return { suggestions };
  }

  getRecentContext(user: AuthenticatedUser): Promise<RecentSearchContextResponse> {
    if (!this.historyRepo) {
      return Promise.resolve({ recentSearches: [], recentlyViewed: [] });
    }
    return this.historyRepo.getRecentContext(user);
  }

  async saveRecentSearch(user: AuthenticatedUser, payload: SaveRecentSearchPayload): Promise<void> {
    if (!this.historyRepo) return;
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    await this.historyRepo.saveSearchHistory(tenantId, user.id, payload);
  }

  async clearRecentHistory(user: AuthenticatedUser): Promise<void> {
    if (!this.historyRepo) return;
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    await this.historyRepo.clearSearchHistory(tenantId, user.id);
  }

  async recordEntityVisit(user: AuthenticatedUser, payload: RecordSearchVisitPayload): Promise<void> {
    if (!this.historyRepo) return;
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    await this.historyRepo.recordEntityVisit(tenantId, user.id, payload);
  }

  private emptyResponse(
    parsed: ReturnType<typeof parseGlobalSearchQuery>,
    startMs: number,
  ): GlobalSearchResponse {
    return {
      query: parsed.rawQuery,
      intent: detectSearchIntent(parsed.rawQuery),
      parsed,
      total: 0,
      timingMs: Date.now() - startMs,
      truncated: false,
      partialFailures: [],
      categoryCounts: createEmptyCategoryCounts(),
      entityCounts: {},
      results: [],
    };
  }

  private providerMatchesScope(
    provider: GlobalSearchProvider,
    ctx: SearchExecutionContext,
  ): boolean {
    if (ctx.category !== 'all' && !provider.categories.includes(ctx.category)) {
      return false;
    }
    if (ctx.entityTypes && !provider.entityTypes.some((e) => ctx.entityTypes!.has(e))) {
      return false;
    }
    return true;
  }
}
