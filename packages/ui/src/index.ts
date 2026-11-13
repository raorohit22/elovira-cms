/**
 * @elovira/ui — design-system entry point (seed).
 *
 * Phase 1 scope: a minimal, dependency-light set of shared primitives that are
 * safe to import from anywhere. The full clinic UI library (shadcn/ui, Radix,
 * Tailwind 4 tokens, dashboards) remains in apps/web and is NOT duplicated
 * here. New shared components are promoted into this package only when a
 * second consumer genuinely needs them — avoiding premature abstraction.
 */

export * from './design-tokens';
export * from './ui';
