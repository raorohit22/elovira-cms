import { describe, it, expect, vi, beforeEach } from 'vitest';
import { UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { AuthService } from '../auth.service';
import * as bcrypt from 'bcryptjs';

describe('AuthService', () => {
  let authService: AuthService;
  let mockDb: any;
  let mockRedis: any;
  let mockLogger: any;

  beforeEach(() => {
    mockDb = {
      query: vi.fn(),
    };
    mockRedis = {
      get: vi.fn(),
      set: vi.fn(),
      del: vi.fn(),
    };
    mockLogger = {
      log: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
    };

    authService = new AuthService(mockDb, mockRedis, mockLogger);
  });

  it('rejects login when user does not exist', async () => {
    mockDb.query.mockResolvedValueOnce({ rows: [] });

    await expect(
      authService.login({ email: 'nonexistent@elovira.com', password: 'Password@123' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects login when password does not match', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword@123', 4);
    mockDb.query.mockResolvedValueOnce({
      rows: [
        {
          id: 'user-1',
          email: 'admin@elovira.com',
          password_hash: passwordHash,
          first_name: 'Admin',
          last_name: 'User',
          is_active: true,
        },
      ],
    });

    await expect(
      authService.login({ email: 'admin@elovira.com', password: 'WrongPassword' }),
    ).rejects.toThrow(UnauthorizedException);
  });

  it('rejects login when user has no active tenant memberships', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword@123', 4);
    mockDb.query
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'user-1',
            email: 'admin@elovira.com',
            password_hash: passwordHash,
            first_name: 'Admin',
            last_name: 'User',
            is_active: true,
          },
        ],
      })
      .mockResolvedValueOnce({ rows: [] }); // No memberships

    await expect(
      authService.login({ email: 'admin@elovira.com', password: 'CorrectPassword@123' }),
    ).rejects.toThrow(ForbiddenException);
  });

  it('authenticates user and returns AuthSession with token', async () => {
    const passwordHash = await bcrypt.hash('CorrectPassword@123', 4);
    mockDb.query
      .mockResolvedValueOnce({
        rows: [
          {
            id: 'user-1',
            email: 'admin@elovira.com',
            password_hash: passwordHash,
            first_name: 'Admin',
            last_name: 'User',
            is_active: true,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          },
        ],
      })
      .mockResolvedValueOnce({
        rows: [
          {
            tenant_id: 'tenant_apollo',
            tenant_name: 'Apollo Clinic',
            tenant_slug: 'apollo-clinic',
            role_name: 'SuperAdmin',
            permissions: ['*'],
          },
        ],
      });

    const session = await authService.login({
      email: 'admin@elovira.com',
      password: 'CorrectPassword@123',
    });

    expect(session).toBeDefined();
    expect(session.user.email).toBe('admin@elovira.com');
    expect(session.activeTenant.tenantId).toBe('tenant_apollo');
    expect(session.accessToken).toBeDefined();
    expect(mockRedis.set).toHaveBeenCalled();
  });
});
