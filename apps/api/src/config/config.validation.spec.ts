import 'reflect-metadata';
import { validate } from './config.validation';

describe('Environment Configuration Validation (SEC-2 Fail-Closed)', () => {
  const validProdEnv = {
    NODE_ENV: 'production',
    PORT: 3000,
    DATABASE_URL: 'postgresql://app_user:StrongProdPass99@db.elovira.internal:5432/elovira_prod',
    JWT_SECRET: 'x9K#mP2vQ8nL5wR7zC4tY6uB1hJ3sF9aD0gN2eM4pW6',
    MASTER_KEY_HEX: '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef',
  };

  it('rejects committed default compose secret in production', () => {
    expect(() =>
      validate({
        ...validProdEnv,
        JWT_SECRET: 'elovira-enterprise-production-jwt-secret-key-32chars-min-2026-secure',
      }),
    ).toThrow(/JWT_SECRET/);
  });

  it('rejects short secrets under 32 characters in production', () => {
    expect(() =>
      validate({
        ...validProdEnv,
        JWT_SECRET: 'too-short-secret',
      }),
    ).toThrow(/32 characters/);
  });

  it('rejects local default postgres credentials in production', () => {
    expect(() =>
      validate({
        ...validProdEnv,
        DATABASE_URL: 'postgresql://postgres:postgres@localhost:5432/enterprise_core',
      }),
    ).toThrow(/DATABASE_URL/);
  });

  it('rejects missing MASTER_KEY_HEX and AWS_KMS_KEY_ID in production', () => {
    const { MASTER_KEY_HEX: _, ...withoutKey } = validProdEnv;
    expect(() => validate(withoutKey)).toThrow(/MASTER_KEY_HEX|AWS_KMS_KEY_ID/);
  });

  it('accepts strong non-default production environment configuration', () => {
    const validated = validate(validProdEnv);
    expect(validated.NODE_ENV).toBe('production');
  });
});
