/**
 * @fileoverview Universal ID Lookup Engine (Indexed Exact Match, RBAC & Audit Logging)
 * @module modules/search/universal-lookup.service
 */

import * as crypto from 'crypto';
import { Injectable, Logger, Optional } from '@nestjs/common';
import type { SearchResultItem, UniversalLookupResponse } from '@elovira/contracts';
import { RequestContext } from '../../common/context/request-context';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { buildFullSearchContext } from './global-search-context.helper';
import { parseGlobalSearchQuery } from './global-search-query.parser';
import { hasSearchPermission } from './global-search-scoring.helper';
import { detectIdentifierEntities } from './lookup-identifier.detector';
import { SECONDARY_LOOKUP_SPECS } from './universal-lookup-secondary.specs';
import { UNIVERSAL_LOOKUP_SPECS, type LookupResolverSpec } from './universal-lookup.specs';

const ALL_LOOKUP_SPECS: Readonly<Partial<Record<string, LookupResolverSpec>>> = {
  ...UNIVERSAL_LOOKUP_SPECS,
  ...SECONDARY_LOOKUP_SPECS,
};

@Injectable()
export class UniversalLookupService {
  private readonly logger = new Logger(UniversalLookupService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  /**
   * Detects identifier entity types and executes indexed exact (`=`) queries strictly within
   * caller RBAC, tenant, and branch authorization boundaries. Never returns fuzzy partial ID matches.
   */
  async lookupByIdentifier(
    user: AuthenticatedUser,
    rawIdentifier: string,
  ): Promise<UniversalLookupResponse> {
    const startMs = Date.now();
    const identifier = rawIdentifier.trim();
    const detectedEntityTypes = detectIdentifierEntities(identifier);

    if (!identifier || detectedEntityTypes.length === 0 || !this.dbService?.getPool?.()) {
      return {
        identifier,
        detectedEntityTypes,
        exactMatch: null,
        candidates: [],
        timingMs: Date.now() - startMs,
      };
    }

    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    const ctx = await buildFullSearchContext(
      this.dbService,
      tenantId,
      user,
      { q: identifier },
      parseGlobalSearchQuery(identifier),
      false,
    );
    if (ctx.isPatientOnly) {
      return {
        identifier,
        detectedEntityTypes,
        exactMatch: null,
        candidates: [],
        timingMs: Date.now() - startMs,
      };
    }

    const authorizedSpecs = detectedEntityTypes
      .map((entityType) => ALL_LOOKUP_SPECS[entityType])
      .filter((spec): spec is LookupResolverSpec => Boolean(spec))
      .filter((spec) =>
        spec.requiredPermissions.length === 0 || hasSearchPermission(ctx, spec.requiredPermissions),
      );

    const settled = await Promise.allSettled(
      authorizedSpecs.map((spec) => spec.execute(this.dbService!, ctx, identifier)),
    );

    const candidates: SearchResultItem[] = [];
    for (let i = 0; i < settled.length; i += 1) {
      const outcome = settled[i];
      if (outcome.status === 'fulfilled' && outcome.value) {
        candidates.push(outcome.value);
      }
    }

    const exactMatch = candidates[0] || null;
    if (exactMatch) {
      const matchedSpec = ALL_LOOKUP_SPECS[exactMatch.entityType];
      if (matchedSpec?.sensitiveAudit) {
        void this.emitLookupAudit(tenantId, user.id, exactMatch);
      }
    }

    return {
      identifier,
      detectedEntityTypes,
      exactMatch,
      candidates,
      timingMs: Date.now() - startMs,
    };
  }

  private async emitLookupAudit(
    tenantId: string,
    actorId: string,
    item: SearchResultItem,
  ): Promise<void> {
    if (!this.dbService?.getPool?.()) return;
    try {
      const id = `audit_${crypto.randomBytes(8).toString('hex')}`;
      await this.dbService.query(
        `INSERT INTO audit_logs (
           id, action, actor_id, actor_type, resource_type, resource_id, changes, tenant_id, created_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, $8, NOW())`,
        [
          id,
          'COMMAND_CENTER_ID_LOOKUP',
          actorId,
          'USER',
          item.entityType,
          item.id,
          JSON.stringify({ code: item.code || item.id, title: item.title }),
          tenantId,
        ],
        tenantId,
      );
    } catch (error) {
      this.logger.debug(`Lookup audit skipped: ${(error as Error).message}`);
    }
  }
}
