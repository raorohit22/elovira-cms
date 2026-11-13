/**
 * @fileoverview Startup Environment Validation Test Suite (Gate 8)
 * @module config/config.validation.spec
 */

import 'reflect-metadata';
import { validate, Environment } from './config.validation';

describe('ConfigValidation (Gate 8 - Fail-Fast Startup Environment Security)', () => {
  it('should accept valid development configuration with defaults', () => {
    const config = {
      NODE_ENV: 'development',
    };
    const validated = validate(config);
    expect(validated.NODE_ENV).toBe(Environment.Development);
    expect(validated.PORT).toBe(3000);
    expect(validated.JWT_SECRET).toBeDefined();
  });

  it('should accept valid test configuration', () => {
    const config = {
      NODE_ENV: 'test',
      PORT: 3001,
    };
    const validated = validate(config);
    expect(validated.NODE_ENV).toBe(Environment.Test);
    expect(validated.PORT).toBe(3001);
  });

  it('should accept hardened production configuration', () => {
    const config = {
      NODE_ENV: 'production',
      PORT: 3000,
      DATABASE_URL: 'postgresql://prod_user:SuperSecurePass123!@db.prod.enterprise.internal:5432/enterprise_prod?sslmode=require',
      JWT_SECRET: 'production_enterprise_super_secret_jwt_key_32chars_min!',
      REDIS_HOST: 'redis.prod.enterprise.internal',
      REDIS_PORT: 6379,
    };
    const validated = validate(config);
    expect(validated.NODE_ENV).toBe(Environment.Production);
    expect(validated.PORT).toBe(3000);
    expect(validated.JWT_SECRET).toBe(config.JWT_SECRET);
  });

  it('should fail fast in production if JWT_SECRET is missing or default', () => {
    const config = {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://prod_user:pass@db.prod:5432/enterprise_prod',
      JWT_SECRET: 'dev-enterprise-jwt-secret-do-not-use-in-prod-1234567890',
    };
    expect(() => validate(config)).toThrow(
      'Critical Security Failure: JWT_SECRET must be explicitly set and cannot use insecure default in production.',
    );
  });

  it('should fail fast in production if JWT_SECRET is shorter than 32 characters', () => {
    const config = {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://prod_user:pass@db.prod:5432/enterprise_prod',
      JWT_SECRET: 'short_insecure_secret_123',
    };
    expect(() => validate(config)).toThrow(
      'Critical Security Failure: JWT_SECRET must be at least 32 characters in production to prevent brute-force forgery.',
    );
  });

  it('should fail fast in production if DATABASE_URL uses insecure local default credentials', () => {
    const config = {
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/enterprise_core',
      JWT_SECRET: 'production_enterprise_super_secret_jwt_key_32chars_min!',
    };
    expect(() => validate(config)).toThrow(
      'Critical Security Failure: DATABASE_URL must not use default local postgres credentials in production.',
    );
  });
});
