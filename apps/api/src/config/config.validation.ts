/**
 * @fileoverview Startup Environment Configuration Validation (Gate 8 & Scaling)
 * @module config/config.validation
 * @description
 * Enforces fail-fast startup behavior by validating that all critical environment variables
 * conform to required enterprise types and security constraints before the application mounts.
 * Prevents runtime panics and security misconfigurations in staging and production.
 *
 * @enterprise-standard MNC Microservice Production Security Standard (Fail-Fast Configuration)
 */

import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, validateSync } from 'class-validator';

/**
 * Standard deployment runtime tiers.
 */
export enum Environment {
  Development = 'development',
  Production = 'production',
  Test = 'test',
}

const INSECURE_JWT_SECRETS = [
  'dev-enterprise-jwt-secret-do-not-use-in-prod-1234567890',
  'elovira-enterprise-production-jwt-secret-key-32chars-min-2026-secure',
  'fallback-secret-key-123456',
  'secret',
  'password',
  'changeme',
  'jwt_secret',
];

/**
 * Schema validating environment variables passed to the node process.
 */
export class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment = Environment.Development;

  @IsNumber()
  @IsOptional()
  PORT: number = 3000;

  @IsString()
  @IsOptional()
  DATABASE_URL: string = 'postgresql://postgres:postgres@localhost:5432/enterprise_platform';

  @IsString()
  @IsOptional()
  DATABASE_REPLICA_URL?: string;

  @IsString()
  @IsOptional()
  PGBOUNCER_ENABLED?: string;

  @IsString()
  @IsOptional()
  JWT_SECRET: string = 'dev-enterprise-jwt-secret-do-not-use-in-prod-1234567890';

  @IsString()
  @IsOptional()
  REDIS_HOST?: string = 'localhost';

  @IsNumber()
  @IsOptional()
  REDIS_PORT?: number = 6379;

  @IsString()
  @IsOptional()
  MASTER_KEY_HEX?: string;

  @IsString()
  @IsOptional()
  AWS_KMS_KEY_ID?: string;

  @IsString()
  @IsOptional()
  ALLOW_DEMO_SEED?: string;

  @IsString()
  @IsOptional()
  COOKIE_SECURE?: string;

  @IsString()
  @IsOptional()
  ORGANIZATION_NAME?: string;

  @IsString()
  @IsOptional()
  INITIAL_ADMIN_EMAIL?: string;

  @IsString()
  @IsOptional()
  TRUST_PROXY?: string = 'false';

  @IsString()
  @IsOptional()
  HTTP_BODY_LIMIT?: string = '15mb';

  @IsString()
  @IsOptional()
  INITIAL_ADMIN_PASSWORD?: string;
}

/**
 * Validates raw process.env object against the EnvironmentVariables validation schema
 * and enforces strict production fail-fast constraints.
 *
 * @param config - Raw dictionary of process environment variables.
 * @returns Fully typed and validated EnvironmentVariables instance.
 * @throws Error if any required variable is invalid or if production security constraints fail.
 */
export function validate(config: Record<string, unknown>): EnvironmentVariables {
  const validatedConfig = plainToInstance(EnvironmentVariables, config, {
    enableImplicitConversion: true,
  });
  const errors = validateSync(validatedConfig, {
    skipMissingProperties: false,
  });

  if (errors.length > 0) {
    throw new Error(`Critical Config Validation Failure on Startup: ${errors.toString()}`);
  }

  // Strict Production Security Hardening & Fail-Fast Guardrails
  if (validatedConfig.NODE_ENV === Environment.Production) {
    if (!config.JWT_SECRET || INSECURE_JWT_SECRETS.includes(String(config.JWT_SECRET).trim())) {
      throw new Error(
        'Critical Security Failure: JWT_SECRET must be explicitly set and cannot use insecure default in production.',
      );
    }

    if (String(config.JWT_SECRET).length < 32) {
      throw new Error(
        'Critical Security Failure: JWT_SECRET must be at least 32 characters in production to prevent brute-force forgery.',
      );
    }

    if (
      !config.DATABASE_URL ||
      String(config.DATABASE_URL).includes('postgres:postgres@localhost')
    ) {
      throw new Error(
        'Critical Security Failure: DATABASE_URL must not use default local postgres credentials in production.',
      );
    }

    const masterKeyHex = String(config.MASTER_KEY_HEX || '').trim();
    const kmsKeyId = String(config.AWS_KMS_KEY_ID || '').trim();
    if (!/^[0-9a-fA-F]{64}$/.test(masterKeyHex) && !kmsKeyId) {
      throw new Error(
        'Critical Security Failure: Production requires either a 64-hex-character MASTER_KEY_HEX or AWS_KMS_KEY_ID for KMS envelope encryption.',
      );
    }
  }

  return validatedConfig;
}
