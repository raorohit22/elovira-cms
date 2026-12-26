/**
 * @elovira/contracts — entry point.
 *
 * Policy: this package holds shared API request/response CONTRACTS and
 * validation rules that cross the API↔Web boundary. It deliberately does NOT
 * hold the full domain model (that stays in apps/api) — only the stable,
 * cross-cutting contracts both sides need to agree on.
 */

export * from './auth';
export * from './tenant';
export * from './health';
export * from './pagination';
export * from './clinic';
export * from './unified-dashboard';
export * from './documents';
export * from './preferences';
export * from './search';
export * from './notifications';
export * from './masters';
