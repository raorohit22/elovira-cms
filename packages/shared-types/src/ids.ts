/**
 * Identifier primitives.
 *
 * Elovira entity identifiers are opaque, prefixed, and transport-safe. The
 * `Id<T>` brand keeps them distinct from plain strings at call sites while
 * remaining cheap (a type-level brand only, no runtime wrapper).
 */

/** Runtime-agnostic string identifier. */
export type Identifier = string;

/**
 * Branded identifier per entity kind. The brand (`EntityName`) is erased at
 * runtime; it only protects type safety so an appointment id can't be
 * silently passed where a patient id is expected.
 */
export type Id<EntityName extends string> = Identifier & {
  readonly __entity?: EntityName;
};

/**
 * A tenant partition identifier. Distinct from a user id and from the
 * authenticated subject claim.
 *
 * SECURITY: this is a data type only. It must NEVER be derived from an
 * untrusted client header. The authoritative tenant for a request is the
 * signed JWT claim; see packages/contracts / docs/security/security-baseline.md.
 */
export type TenantId = Identifier & { readonly __tenant?: true };
