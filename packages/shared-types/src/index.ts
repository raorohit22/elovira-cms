/**
 * @elovira/shared-types — entry point.
 *
 * Policy (per Elovira Phase 1): this package contains ONLY genuinely shared,
 * transport- and domain-agnostic primitives. Domain models (Patient,
 * Appointment, etc.) remain in apps/api and are NOT lifted here. Adding a
 * type here requires proving that it is shared across an application
 * boundary (API ↔ Web) and carries no NestJS / Prisma / app-specific shape.
 */

export * from './envelope';
export * from './pagination';
export * from './ids';
export * from './tenant';
