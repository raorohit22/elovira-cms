/**
 * Environment validation primitives (API side).
 *
 * SECURITY INVARIANT: production MUST fail fast when required secrets are
 * absent or fall back to well-known insecure values. A missing JWT_SECRET in
 * production is a hard boot error — never a fallback to a hardcoded key
 * (remediation of SEC-2 / Phase 0 finding "hardcoded JWT fallback secrets").
 */

export type NodeEnv = 'development' | 'test' | 'production';

/** Minimal structural shape of the process environment we validate. */
export type EnvLike = Record<string, string | undefined>;

export interface RequiredEnvSpec {
  /** Variable name. */
  name: string;
  /** Present in every environment, or only some. */
  requiredIn?: Array<'development' | 'test' | 'production'>;
  /** Values that count as "insecure / placeholder" and fail validation. */
  insecureValues?: string[];
  /** Minimum length the value must meet (secrets). */
  minLength?: number;
  /** Error message override. */
  message?: string;
}

export interface EnvValidationResult {
  ok: boolean;
  errors: string[];
}

/**
 * Validates `env` against `spec` for the given `nodeEnv`.
 *
 * @returns a result with all violations collected (not fail-fast on first),
 * so operators see the complete list of misconfiguration in one boot attempt.
 */
export function validateEnv(
  env: EnvLike,
  spec: RequiredEnvSpec[],
  nodeEnv: NodeEnv,
): EnvValidationResult {
  const errors: string[] = [];

  for (const rule of spec) {
    const value = env[rule.name];
    const required = rule.requiredIn?.includes(nodeEnv) ?? false;

    if (value === undefined || value === '') {
      if (required) {
        errors.push(
          rule.message ?? `Environment variable ${rule.name} is required in ${nodeEnv}.`,
        );
      }
      continue;
    }

    const trimmed = value.trim();

    if (rule.insecureValues?.some((insecure) => insecure.trim() === trimmed)) {
      errors.push(
        rule.message ??
          `Environment variable ${rule.name} uses a known-insecure value and must be set to a unique secret.`,
      );
    }

    if (rule.minLength && trimmed.length < rule.minLength) {
      errors.push(
        rule.message ??
          `Environment variable ${rule.name} must be at least ${rule.minLength} characters.`,
      );
    }
  }

  return { ok: errors.length === 0, errors };
}

/**
 * The canonical Elovira API environment spec.
 *
 * JWT_SECRET and DATABASE_URL are required in production; in development a
 * deterministic local default is acceptable but still flagged if the value
 * matches a known-insecure string.
 */
export const API_ENV_SPEC: RequiredEnvSpec[] = [
  {
    name: 'NODE_ENV',
    requiredIn: [],
    insecureValues: [],
  },
  {
    name: 'JWT_SECRET',
    requiredIn: ['production'],
    insecureValues: [
      'dev-enterprise-jwt-secret-do-not-use-in-prod-1234567890',
      'fallback-secret-key-123456',
      'production_enterprise_super_secret_jwt_key_32chars_min!',
      'secret',
      'changeme',
    ],
    minLength: 32,
    message:
      'JWT_SECRET must be a unique secret of at least 32 characters. ' +
      'Known-insecure development values are rejected in production.',
  },
  {
    name: 'DATABASE_URL',
    requiredIn: ['production'],
    insecureValues: [
      'postgresql://postgres:postgres@localhost:5432/enterprise_core',
      'postgresql://app_user:app_user_secure_pass_2026@localhost:5432/enterprise_core',
    ],
    message:
      'DATABASE_URL must point at a real database. Default/local credentials are rejected in production.',
  },
];

/**
 * Validates API environment and throws with the full violation list when
 * invalid. Use at bootstrap (fail-fast); the thrown error message is safe to
 * log and surface to operators (it names variable names, never values).
 */
export function assertValidEnv(
  env: EnvLike,
  spec: RequiredEnvSpec[],
  nodeEnv: NodeEnv,
): void {
  const result = validateEnv(env, spec, nodeEnv);
  if (!result.ok) {
    throw new Error(
      `Environment validation failed:\n${result.errors.map((e) => `  - ${e}`).join('\n')}`,
    );
  }
}
