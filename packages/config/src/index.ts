/**
 * @elovira/config — shared, dependency-free runtime configuration helpers.
 *
 * Phase 1 scope: environment validation primitives used by both apps
 * (API bootstrap + Web runtime constants). Keeping it dependency-free means
 * the API's fail-fast startup check cannot silently depend on a package that
 * never installed.
 */

export * from './env';
export * from './web-env';
