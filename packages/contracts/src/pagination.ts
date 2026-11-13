/**
 * Shared pagination contract re-exported at the API boundary.
 *
 * Lives in shared-types to avoid a duplicate source of truth; this re-export
 * is convenience-only for consumers importing from @elovira/contracts.
 */
export type { PaginationRequest, PaginationMeta, Paginated } from '@elovira/shared-types';
