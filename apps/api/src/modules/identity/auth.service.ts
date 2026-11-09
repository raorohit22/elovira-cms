/**
 * @fileoverview Authentication & Identity Service
 * @description
 * Handles credential verification, multi-tenant role resolution, JWT generation,
 * session revocation in Redis, and tenant context switching.
 */

import {
  Injectable,
  Inject,
  UnauthorizedException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import * as jwt from 'jsonwebtoken';
import { DatabaseService } from '../../platform/database/database.service';
import { RedisService } from '../../platform/redis/redis.service';
import { AppLoggerService } from '../../platform/logging/logger.service';
import { LoginDto, RefreshTokenDto, SwitchTenantDto } from '@elovira/contracts';
import { CanonicalUser, UserTenantMembership, AuthSession } from '@elovira/shared-types';

interface UserDbRow {
  id: string;
  email: string;
  password_hash: string;
  first_name: string;
  last_name: string;
  phone?: string;
  avatar_url?: string;
  is_active: boolean;
  created_at: string;
  updated_at: string;
}

interface TenantMembershipRow {
  tenant_id: string;
  tenant_name: string;
  tenant_slug: string;
  role_name: string;
  permissions: string[];
}

@Injectable()
export class AuthService {
  private readonly jwtSecret =
    process.env.JWT_SECRET || 'elovira-enterprise-secret-key-change-in-prod';
  private readonly accessTokenExpiry = '15m';
  private readonly refreshTokenExpiry = '7d';

  constructor(
    @Inject(DatabaseService) private readonly db: DatabaseService,
    @Inject(RedisService) private readonly redis: RedisService,
    @Inject(AppLoggerService) private readonly logger: AppLoggerService,
  ) {}

  /**
   * Authenticates user credentials, loads multi-tenant memberships, and issues tokens.
   */
  async login(dto: LoginDto): Promise<AuthSession> {
    const { rows } = await this.db.query<UserDbRow>(
      'SELECT id, email, password_hash, first_name, last_name, phone, avatar_url, is_active, created_at, updated_at FROM users WHERE email = $1 LIMIT 1;',
      [dto.email.toLowerCase()],
    );

    const user = rows[0];
    if (!user) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    if (!user.is_active) {
      throw new UnauthorizedException(
        'Account has been deactivated. Please contact administrator.',
      );
    }

    const isPasswordValid = await bcrypt.compare(dto.password, user.password_hash);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }

    const memberships = await this.loadUserMemberships(user.id);
    if (memberships.length === 0) {
      throw new ForbiddenException(
        'User is not assigned to any active clinic tenant organization.',
      );
    }

    const activeTenant = memberships[0]!;
    const canonicalUser: CanonicalUser = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: `${user.first_name} ${user.last_name}`.trim(),
      phone: user.phone,
      avatarUrl: user.avatar_url,
      isActive: user.is_active,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
    };

    const accessToken = this.generateAccessToken(canonicalUser, activeTenant);
    const refreshToken = this.generateRefreshToken(canonicalUser.id);

    // Store refresh token in Redis (7 days TTL)
    await this.redis.set(`auth:refresh:${user.id}:${refreshToken}`, 'valid', 7 * 24 * 3600);

    this.logger.log(`[AUTH] User '${user.email}' logged in successfully.`, 'AuthService');

    return {
      user: canonicalUser,
      activeTenant,
      availableTenants: memberships,
      accessToken,
      expiresIn: 900, // 15 minutes in seconds
    };
  }

  /**
   * Refreshes access token using a valid, non-revoked refresh token.
   */
  async refresh(dto: RefreshTokenDto): Promise<{ accessToken: string; expiresIn: number }> {
    let payload: { userId: string };
    try {
      payload = jwt.verify(dto.refreshToken, this.jwtSecret) as { userId: string };
    } catch {
      throw new UnauthorizedException('Invalid or expired refresh token.');
    }

    const isValidInRedis = await this.redis.get(
      `auth:refresh:${payload.userId}:${dto.refreshToken}`,
    );
    if (!isValidInRedis) {
      throw new UnauthorizedException('Refresh token has been revoked or expired.');
    }

    const { rows } = await this.db.query<UserDbRow>(
      'SELECT id, email, first_name, last_name, is_active FROM users WHERE id = $1 LIMIT 1;',
      [payload.userId],
    );

    const user = rows[0];
    if (!user || !user.is_active) {
      throw new UnauthorizedException('User account no longer active.');
    }

    const memberships = await this.loadUserMemberships(user.id);
    if (memberships.length === 0) {
      throw new ForbiddenException('User has no active tenant memberships.');
    }

    const activeTenant = memberships[0]!;
    const canonicalUser: CanonicalUser = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: `${user.first_name} ${user.last_name}`.trim(),
      isActive: user.is_active,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newAccessToken = this.generateAccessToken(canonicalUser, activeTenant);
    return {
      accessToken: newAccessToken,
      expiresIn: 900,
    };
  }

  /**
   * Revokes refresh token in Redis.
   */
  async logout(userId: string, refreshToken?: string): Promise<void> {
    if (refreshToken) {
      await this.redis.del(`auth:refresh:${userId}:${refreshToken}`);
    }
    this.logger.log(`[AUTH] User '${userId}' logged out.`, 'AuthService');
  }

  /**
   * Returns current authenticated user profile and memberships.
   */
  async getMe(
    userId: string,
    activeTenantId?: string,
  ): Promise<{
    user: CanonicalUser;
    activeTenant: UserTenantMembership;
    availableTenants: UserTenantMembership[];
  }> {
    const { rows } = await this.db.query<UserDbRow>(
      'SELECT id, email, first_name, last_name, phone, avatar_url, is_active, created_at, updated_at FROM users WHERE id = $1 LIMIT 1;',
      [userId],
    );

    const user = rows[0];
    if (!user) {
      throw new NotFoundException('User profile not found.');
    }

    const memberships = await this.loadUserMemberships(user.id);
    const activeTenant = memberships.find((m) => m.tenantId === activeTenantId) || memberships[0];

    if (!activeTenant) {
      throw new ForbiddenException('User has no active tenant memberships.');
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.first_name,
        lastName: user.last_name,
        fullName: `${user.first_name} ${user.last_name}`.trim(),
        phone: user.phone,
        avatarUrl: user.avatar_url,
        isActive: user.is_active,
        createdAt: user.created_at,
        updatedAt: user.updated_at,
      },
      activeTenant,
      availableTenants: memberships,
    };
  }

  /**
   * Switches user's active tenant session and generates new tenant-scoped access token.
   */
  async switchTenant(
    userId: string,
    dto: SwitchTenantDto,
  ): Promise<{ accessToken: string; activeTenant: UserTenantMembership }> {
    const memberships = await this.loadUserMemberships(userId);
    const targetTenant = memberships.find((m) => m.tenantId === dto.tenantId);

    if (!targetTenant) {
      throw new ForbiddenException(`User does not have access to tenant '${dto.tenantId}'.`);
    }

    const { rows } = await this.db.query<UserDbRow>(
      'SELECT id, email, first_name, last_name, is_active FROM users WHERE id = $1 LIMIT 1;',
      [userId],
    );

    const user = rows[0]!;
    const canonicalUser: CanonicalUser = {
      id: user.id,
      email: user.email,
      firstName: user.first_name,
      lastName: user.last_name,
      fullName: `${user.first_name} ${user.last_name}`.trim(),
      isActive: user.is_active,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };

    const newAccessToken = this.generateAccessToken(canonicalUser, targetTenant);
    return {
      accessToken: newAccessToken,
      activeTenant: targetTenant,
    };
  }

  private async loadUserMemberships(userId: string): Promise<UserTenantMembership[]> {
    const query = `
      SELECT 
        t.id AS tenant_id,
        t.name AS tenant_name,
        t.slug AS tenant_slug,
        r.name AS role_name,
        COALESCE(
          array_agg(rp.permission) FILTER (WHERE rp.permission IS NOT NULL),
          ARRAY[]::varchar[]
        ) AS permissions
      FROM user_roles ur
      JOIN tenants t ON t.id = ur.tenant_id AND t.is_active = true
      JOIN roles r ON r.id = ur.role_id
      LEFT JOIN role_permissions rp ON rp.role_id = r.id
      WHERE ur.user_id = $1
      GROUP BY t.id, t.name, t.slug, r.name;
    `;

    const { rows } = await this.db.query<TenantMembershipRow>(query, [userId]);

    // Group roles and permissions by tenant
    const map = new Map<string, UserTenantMembership>();
    for (const row of rows) {
      const existing = map.get(row.tenant_id);
      if (existing) {
        if (!existing.roles.includes(row.role_name)) {
          existing.roles.push(row.role_name);
        }
        for (const p of row.permissions) {
          if (!existing.permissions.includes(p)) {
            existing.permissions.push(p);
          }
        }
      } else {
        map.set(row.tenant_id, {
          tenantId: row.tenant_id,
          tenantName: row.tenant_name,
          tenantSlug: row.tenant_slug,
          roles: [row.role_name],
          permissions: [...row.permissions],
        });
      }
    }

    return Array.from(map.values());
  }

  private generateAccessToken(user: CanonicalUser, tenant: UserTenantMembership): string {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        tenantId: tenant.tenantId,
        roles: tenant.roles,
        permissions: tenant.permissions,
      },
      this.jwtSecret,
      { expiresIn: this.accessTokenExpiry },
    );
  }

  private generateRefreshToken(userId: string): string {
    return jwt.sign(
      {
        userId,
        timestamp: Date.now(),
      },
      this.jwtSecret,
      { expiresIn: this.refreshTokenExpiry },
    );
  }
}
