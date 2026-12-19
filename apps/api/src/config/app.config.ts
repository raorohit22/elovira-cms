/**
 * @fileoverview Application Configuration Factory
 * @module config/app.config
 * @description
 * Defines the centralized runtime configuration factory registered under the 'app' namespace.
 * Extracts environment variables with safe development defaults and strongly-typed structural parsing.
 *
 * Covers:
 * - Network listener and base routing (PORT, NODE_ENV, API_PREFIX)
 * - Security & Access Controls (CORS_ORIGIN, JWT secrets, expiry)
 * - Distributed state & relational persistence (DATABASE_URL, DATABASE_REPLICA_URL, Redis host/port)
 * - High-throughput connection pooling & PgBouncer configuration
 * - Distributed Denial-of-Service (DDoS) / Brute-force rate limiting thresholds
 *
 * @enterprise-standard 12-Factor App Config Principle (Factor III: Config in environment)
 */

import { registerAs } from '@nestjs/config';

export const appConfig = registerAs('app', () => ({
  /**
   * HTTP port on which the service accepts connections. Defaults to 3000.
   */
  port: parseInt(process.env.PORT || '3000', 10),

  /**
   * Operational deployment mode: 'development' | 'production' | 'test'.
   */
  nodeEnv: process.env.NODE_ENV || 'development',

  /**
   * Root API route prefix prepended to all application controllers.
   */
  apiPrefix: process.env.API_PREFIX || 'api/v1',

  /**
   * Explicit allowlist of allowed CORS origins, as a comma-separated string
   * (e.g. "https://clinic.example.com,https://admin.example.com").
   *
   * SECURITY (SEC-3): No default. An unset value means "no origin allowed"
   * (fail-closed). Wildcards are rejected at startup by config.validation.ts,
   * so a misconfiguration cannot silently fall back to `*` + credentials.
   */
  corsOrigin: process.env.CORS_ORIGIN || '',

  /**
   * Cryptographic JSON Web Token signing parameters.
   *
   * SECURITY (SEC-2): No insecure default. The secret must be provided via
   * environment in every environment. In development and test, a developer
   * sets an explicit value (e.g. in .env / .env.example). In production the
   * startup validator (config.validation.ts) rejects missing/known-insecure
   * values, so there is no silent fallback to a hardcoded key.
   */
  jwt: {
    secret: process.env.JWT_SECRET || '',
    expiresIn: process.env.JWT_EXPIRES_IN || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  },

  /**
   * PostgreSQL relational database connection pooling & read replica routing.
   */
  database: {
    url: process.env.DATABASE_URL || 'postgresql://localhost:5432/enterprise_core',
    migrationUrl: process.env.MIGRATION_DATABASE_URL || 'postgresql://localhost:5432/enterprise_core',
    replicaUrl: process.env.DATABASE_REPLICA_URL || undefined,
    pgbouncer: {
      enabled: process.env.PGBOUNCER_ENABLED === 'true',
      port: parseInt(process.env.PGBOUNCER_PORT || '6432', 10),
    },
    pool: {
      max: parseInt(process.env.DB_POOL_MAX || '25', 10),
      min: parseInt(process.env.DB_POOL_MIN || '2', 10),
      idleTimeoutMillis: parseInt(process.env.DB_POOL_IDLE_TIMEOUT || '30000', 10),
      connectionTimeoutMillis: parseInt(process.env.DB_POOL_CONN_TIMEOUT || '5000', 10),
    },
  },

  /**
   * Distributed Redis cache and pub/sub cluster configuration.
   */
  redis: {
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
    password: process.env.REDIS_PASSWORD || undefined,
  },

  /**
   * Maximum HTTP JSON and URL-encoded payload size accepted by Express body parsers.
   * Needed for clinic branding logos, watermarks, rich HTML previews, and large exports.
   */
  bodyLimit: process.env.HTTP_BODY_LIMIT || '15mb',

  /**
   * Trusted reverse-proxy policy (e.g. 'false', '1', 'loopback,uniquelocal', or CIDR list).
   */
  trustProxy: process.env.TRUST_PROXY || 'false',

  /**
   * Application-layer rate limiting parameters.
   */
  throttler: {
    ttl: parseInt(process.env.RATE_LIMIT_TTL || '60', 10),
    limit: parseInt(process.env.RATE_LIMIT_MAX || '100', 10),
  },
}));
