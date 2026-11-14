/**
 * @fileoverview Identity and Access Management (IAM) Core Service
 * @module modules/iam/iam.service
 * @description
 * High-security identity provider handling user registration, authentication, brute-force defense,
 * role management, and cryptographic token verification.
 *
 * Security Controls Enforced:
 * 1. Brute-Force Lockout Mitigation: 5 consecutive failed login attempts trigger an automatic 5-minute
 *    account lockout window tracked in Redis (inspired by Frappe Framework LoginAttemptTracker).
 * 2. Secret Redaction: Passwords and password hashes are stripped from all return envelopes.
 * 3. Bootstrap SuperAdmin Role: The very first registered user in the platform is assigned the
 *    'role_superadmin' role with global wildcard (`*`) access to bootstrap administrative functions.
 * 4. Constant-Time Authentication: Password verification uses bcrypt with work factor 12.
 *
 * @enterprise-standard OWASP Top 10 A07:2021-Identification and Authentication Failures
 */

import {
  Injectable,
  Logger,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { v4 as uuidv4 } from 'uuid';
import { PasswordService } from './services/password.service';
import { TokenService, TokenPayload } from './services/token.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { CreateRoleDto } from './dtos/create-role.dto';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { AuthenticatedUser } from '../../common/types/auth.types';

/**
 * Internal relational user representation.
 */
export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  fullName: string;
  tenantId: string;
  roles: string[];
  permissions: string[];
  isSuperAdmin: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * Tenant-scoped role definition entity.
 */
export interface RoleEntity {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  permissions: string[];
  createdAt: Date;
  updatedAt: Date;
}

@Injectable()
export class IamService {
  private readonly logger = new Logger(IamService.name);
  private readonly users = new Map<string, UserEntity>();
  private readonly roles = new Map<string, RoleEntity>();
  private readonly maxFailedLogins = 5;
  private readonly lockoutSeconds = 300; // 5-minute lockout

  constructor(
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly redisService: RedisService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {
    // Seed default administrative roles on startup
    this.seedDefaultRoles();
  }

  /**
   * Seeds baseline system administrative roles with wildcard privileges.
   */
  private seedDefaultRoles(): void {
    const adminRoleId = 'role_superadmin';
    this.roles.set(adminRoleId, {
      id: adminRoleId,
      name: 'Super Administrator',
      tenantId: 'system',
      permissions: ['*'],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /**
   * Registers a new user account with secure password hashing and token generation.
   * If this is the first user in the system, they are automatically designated as SuperAdmin.
   *
   * @param dto - Registration payload (email, password, fullName, tenantId).
   * @returns Sanitized user profile (excluding passwordHash) and active session token.
   * @throws ConflictException if the email is already registered.
   */
  async register(
    dto: RegisterDto,
  ): Promise<{ user: Omit<UserEntity, 'passwordHash'>; token: string }> {
    for (const user of this.users.values()) {
      if (user.email.toLowerCase() === dto.email.toLowerCase()) {
        throw new ConflictException(`User with email '${dto.email}' already exists`);
      }
    }

    const passwordHash = await this.passwordService.hashPassword(dto.password);
    const userId = `usr_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const now = new Date();

    const isFirstUser = this.users.size === 0;

    const user: UserEntity = {
      id: userId,
      email: dto.email.toLowerCase(),
      passwordHash,
      fullName: dto.fullName,
      tenantId: dto.tenantId,
      roles: isFirstUser ? ['role_superadmin'] : ['role_member'],
      permissions: isFirstUser ? ['*'] : ['users:read', 'tenancy:read'],
      isSuperAdmin: isFirstUser,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };

    this.users.set(userId, user);

    if (this.dbService?.getPool?.()) {
      try {
        // Ensure tenant exists to satisfy foreign key constraints
        await this.dbService.query(
          `INSERT INTO tenants (id, name, slug, plan, is_active, created_at, updated_at)
           VALUES ($1, $2, $3, 'standard', true, NOW(), NOW())
           ON CONFLICT (id) DO NOTHING`,
          [user.tenantId, user.tenantId, user.tenantId.toLowerCase()]
        );

        const nameParts = (dto.fullName || 'User').split(' ');
        const firstName = nameParts[0] || 'User';
        const lastName = nameParts.slice(1).join(' ') || '';

        await this.dbService.query(
          `INSERT INTO users (id, email, password_hash, first_name, last_name, status, failed_login_attempts, tenant_id, metadata, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, 'active', 0, $6, $7, $8, $9)
           ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email, updated_at = EXCLUDED.updated_at`,
          [user.id, user.email, user.passwordHash, firstName, lastName, user.tenantId, JSON.stringify({ isSuperAdmin: user.isSuperAdmin }), user.createdAt, user.updatedAt],
          user.tenantId
        );

        for (const roleId of user.roles) {
          await this.dbService.query(
            `INSERT INTO user_roles (user_id, role_id, tenant_id)
             VALUES ($1, $2, $3)
             ON CONFLICT (user_id, role_id) DO NOTHING`,
            [user.id, roleId, user.tenantId],
            user.tenantId
          );
        }
      } catch (err) {
        this.logger.warn(`[IamService] DB user register error: ${(err as Error).message}`);
      }
    }

    const tokenPayload: TokenPayload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles,
      permissions: user.permissions,
      isSuperAdmin: user.isSuperAdmin,
    };

    const token = this.tokenService.generateToken(tokenPayload);

    // Guarantee that passwordHash is never leaked to callers or response envelopes
    const { passwordHash: _, ...sanitizedUser } = user;
    return { user: sanitizedUser, token };
  }

  /**
   * Authenticates user credentials with brute-force lockout protection.
   *
   * @param dto - Login credentials (email, password).
   * @returns Session token and sanitized user profile.
   * @throws ForbiddenException if account is locked due to repeated failures.
   * @throws UnauthorizedException if credentials are invalid.
   */
  async login(
    dto: LoginDto,
  ): Promise<{ token: string; user: Omit<UserEntity, 'passwordHash'> }> {
    const email = dto.email.toLowerCase();
    const lockoutKey = `lockout:${email}`;
    const failedAttemptsKey = `failed_logins:${email}`;

    // 1. Evaluate brute-force lockout status
    const isLocked = await this.redisService.get(lockoutKey);
    if (isLocked) {
      throw new ForbiddenException(
        `Account is temporarily locked due to multiple failed login attempts. Please try again after 5 minutes.`,
      );
    }

    // 2. Locate user record (in-memory or persistent store)
    let foundUser: UserEntity | null = null;
    for (const u of this.users.values()) {
      if (u.email === email) {
        foundUser = u;
        break;
      }
    }

    if (!foundUser && this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.status, u.tenant_id, u.metadata, u.created_at, u.updated_at,
                  COALESCE(array_agg(ur.role_id) FILTER (WHERE ur.role_id IS NOT NULL), '{}') as roles
           FROM users u
           LEFT JOIN user_roles ur ON u.id = ur.user_id
           WHERE LOWER(u.email) = LOWER($1)
           GROUP BY u.id`,
          [email],
          'system',
        );

        if (res.rows.length > 0) {
          const row = res.rows[0];
          const roles = row.roles || [];
          const isSuperAdmin = row.metadata?.isSuperAdmin || roles.includes('role_superadmin') || false;
          let permissions: string[] = isSuperAdmin ? ['*'] : [];

          if (!isSuperAdmin && roles.length > 0) {
            const permRes = await this.dbService.query(
              `SELECT DISTINCT permission FROM role_permissions WHERE role_id = ANY($1)`,
              [roles],
              row.tenant_id,
            );
            permissions = permRes.rows.map((r: any) => r.permission);
          }

          foundUser = {
            id: row.id,
            email: row.email,
            passwordHash: row.password_hash,
            fullName: `${row.first_name || ''} ${row.last_name || ''}`.trim() || row.email,
            tenantId: row.tenant_id,
            roles,
            permissions,
            isSuperAdmin,
            isActive: row.status === 'active',
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          };
          this.users.set(foundUser.id, foundUser);
        }
      } catch (err) {
        this.logger.warn(`[IamService] Failed to load user from DB during login: ${(err as Error).message}`);
      }
    }

    if (!foundUser || !foundUser.isActive) {
      await this.recordFailedAttempt(email, failedAttemptsKey, lockoutKey);
      throw new UnauthorizedException('Invalid login credentials');
    }

    // 3. Cryptographically verify password hash
    const isPasswordValid = await this.passwordService.verifyPassword(
      dto.password,
      foundUser.passwordHash,
    );
    if (!isPasswordValid) {
      await this.recordFailedAttempt(email, failedAttemptsKey, lockoutKey);
      throw new UnauthorizedException('Invalid login credentials');
    }

    // 4. Clear failure tracker upon successful authentication
    await this.redisService.del(failedAttemptsKey);

    const tokenPayload: TokenPayload = {
      sub: foundUser.id,
      email: foundUser.email,
      tenantId: foundUser.tenantId,
      roles: foundUser.roles,
      permissions: foundUser.permissions,
      isSuperAdmin: foundUser.isSuperAdmin,
    };

    const token = this.tokenService.generateToken(tokenPayload);
    const { passwordHash: _, ...sanitizedUser } = foundUser;

    return { token, user: sanitizedUser };
  }

  /**
   * Records a failed login attempt and triggers account lockout if threshold is exceeded.
   */
  private async recordFailedAttempt(
    email: string,
    failedAttemptsKey: string,
    lockoutKey: string,
  ): Promise<void> {
    const rawAttempts = await this.redisService.get(failedAttemptsKey);
    const attempts = (rawAttempts ? parseInt(rawAttempts, 10) : 0) + 1;

    if (attempts >= this.maxFailedLogins) {
      await this.redisService.set(lockoutKey, 'locked', this.lockoutSeconds);
      await this.redisService.del(failedAttemptsKey);
    } else {
      await this.redisService.set(failedAttemptsKey, attempts.toString(), this.lockoutSeconds);
    }
  }

  /**
   * Creates a new role definition scoped to a tenant.
   *
   * @param dto - Role name, description, and permission grants.
   * @param tenantId - Owning tenant partition identifier.
   * @returns Persisted RoleEntity.
   */
  async createRole(dto: CreateRoleDto, tenantId: string): Promise<RoleEntity> {
    const roleId = `role_${uuidv4().replace(/-/g, '').slice(0, 16)}`;
    const now = new Date();

    const role: RoleEntity = {
      id: roleId,
      name: dto.name,
      description: dto.description,
      tenantId,
      permissions: dto.permissions,
      createdAt: now,
      updatedAt: now,
    };

    this.roles.set(roleId, role);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO roles (id, name, description, is_system, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, false, $4, $5, $6)
           ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, description = EXCLUDED.description, updated_at = EXCLUDED.updated_at`,
          [role.id, role.name, role.description || '', tenantId, role.createdAt, role.updatedAt],
          tenantId
        );

        for (const perm of role.permissions) {
          await this.dbService.query(
            `INSERT INTO role_permissions (role_id, permission, tenant_id)
             VALUES ($1, $2, $3)
             ON CONFLICT (role_id, permission) DO NOTHING`,
            [role.id, perm, tenantId],
            tenantId
          );
        }
      } catch (err) {
        this.logger.warn(`[IamService] DB role create error: ${(err as Error).message}`);
      }
    }

    return role;
  }

  /**
   * Lists roles visible to the current tenant scope (including global system roles).
   *
   * @param tenantId - Requesting tenant identifier.
   * @returns Array of RoleEntity.
   */
  async listRoles(tenantId: string): Promise<RoleEntity[]> {
    const results: RoleEntity[] = [];
    const seenIds = new Set<string>();

    for (const role of this.roles.values()) {
      if (role.tenantId === tenantId || role.tenantId === 'system') {
        results.push(role);
        seenIds.add(role.id);
      }
    }

    if (this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT r.id, r.name, r.description, r.tenant_id, r.created_at, r.updated_at,
                  COALESCE(array_agg(rp.permission) FILTER (WHERE rp.permission IS NOT NULL), '{}') as permissions
           FROM roles r
           LEFT JOIN role_permissions rp ON r.id = rp.role_id
           WHERE r.tenant_id = $1 OR r.tenant_id = 'system'
           GROUP BY r.id`,
          [tenantId],
          tenantId,
        );
        for (const row of res.rows) {
          if (!seenIds.has(row.id)) {
            const role: RoleEntity = {
              id: row.id,
              name: row.name,
              description: row.description,
              tenantId: row.tenant_id,
              permissions: row.permissions || [],
              createdAt: row.created_at,
              updatedAt: row.updated_at,
            };
            results.push(role);
            this.roles.set(role.id, role);
            seenIds.add(role.id);
          }
        }
      } catch (err) {
        this.logger.warn(`[IamService] DB listRoles error: ${(err as Error).message}`);
      }
    }

    return results;
  }

  /**
   * Assigns a role to a user and aggregates newly granted permissions.
   *
   * @param userId - Target user ID.
   * @param roleId - Role ID to assign.
   * @returns Sanitized updated user entity.
   * @throws NotFoundException if user or role does not exist.
   */
  async assignRoleToUser(
    userId: string,
    roleId: string,
  ): Promise<Omit<UserEntity, 'passwordHash'>> {
    const user = this.users.get(userId);
    if (!user) {
      throw new NotFoundException(`User with ID '${userId}' not found`);
    }

    const role = this.roles.get(roleId);
    if (!role) {
      throw new NotFoundException(`Role with ID '${roleId}' not found`);
    }

    if (!user.roles.includes(roleId)) {
      user.roles.push(roleId);
      // Aggregate new permissions without duplicates
      const allPerms = new Set([...user.permissions, ...role.permissions]);
      user.permissions = Array.from(allPerms);
      user.updatedAt = new Date();
    }

    const { passwordHash: _, ...sanitizedUser } = user;
    return sanitizedUser;
  }

  /**
   * Resolves user identity by user ID (in-memory or persistent store).
   *
   * @param userId - Unique user ID.
   * @returns AuthenticatedUser structure or null.
   */
  async getUserById(userId: string): Promise<AuthenticatedUser | null> {
    let user = this.users.get(userId);
    if (!user && this.dbService?.getPool?.()) {
      try {
        const res = await this.dbService.query(
          `SELECT u.id, u.email, u.password_hash, u.first_name, u.last_name, u.status, u.tenant_id, u.metadata, u.created_at, u.updated_at,
                  COALESCE(array_agg(ur.role_id) FILTER (WHERE ur.role_id IS NOT NULL), '{}') as roles
           FROM users u
           LEFT JOIN user_roles ur ON u.id = ur.user_id
           WHERE u.id = $1
           GROUP BY u.id`,
          [userId],
          'system',
        );

        if (res.rows.length > 0) {
          const row = res.rows[0];
          const roles = row.roles || [];
          const isSuperAdmin = row.metadata?.isSuperAdmin || roles.includes('role_superadmin') || false;
          let permissions: string[] = isSuperAdmin ? ['*'] : [];

          if (!isSuperAdmin && roles.length > 0) {
            const permRes = await this.dbService.query(
              `SELECT DISTINCT permission FROM role_permissions WHERE role_id = ANY($1)`,
              [roles],
              row.tenant_id,
            );
            permissions = permRes.rows.map((r: any) => r.permission);
          }

          user = {
            id: row.id,
            email: row.email,
            passwordHash: row.password_hash,
            fullName: `${row.first_name || ''} ${row.last_name || ''}`.trim() || row.email,
            tenantId: row.tenant_id,
            roles,
            permissions,
            isSuperAdmin,
            isActive: row.status === 'active',
            createdAt: row.created_at,
            updatedAt: row.updated_at,
          };
          this.users.set(user.id, user);
        }
      } catch (err) {
        this.logger.warn(`[IamService] Failed to load user by ID from DB: ${(err as Error).message}`);
      }
    }

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles,
      permissions: user.permissions,
      isSuperAdmin: user.isSuperAdmin,
    };
  }

  /**
   * Cryptographically validates a Bearer token and converts claims into AuthenticatedUser.
   *
   * @param token - Compact JWT string.
   * @returns AuthenticatedUser if valid, or null.
   */
  /**
   * Revokes a session token by recording its unique JTI in the distributed Redis revocation blacklist.
   * Enables immediate session termination across horizontal cluster nodes (SEC-002).
   *
   * @param token - Compact JWT string to invalidate immediately.
   * @returns boolean true if successfully blacklisted, false if token is invalid or has no JTI.
   */
  async revokeToken(token: string): Promise<boolean> {
    const payload = this.tokenService.verifyToken(token);
    if (!payload || !payload.jti) {
      return false;
    }

    const now = Math.floor(Date.now() / 1000);
    const remainingTtl = payload.exp ? Math.max(1, payload.exp - now) : 86400;
    const blacklistKey = `blacklist:token:${payload.jti}`;

    await this.redisService.set(blacklistKey, 'revoked', remainingTtl);
    this.logger.log(`[IAM] Revoked token JTI '${payload.jti}' for user ${payload.sub} (TTL: ${remainingTtl}s)`);
    return true;
  }

  /**
   * Checks whether a token JTI has been revoked in the distributed blacklist.
   *
   * @param jti - Unique token identifier.
   * @returns boolean true if revoked, false if active.
   */
  async isTokenRevoked(jti: string): Promise<boolean> {
    const blacklistKey = `blacklist:token:${jti}`;
    const record = await this.redisService.get(blacklistKey);
    return record !== null;
  }

  /**
   * Cryptographically validates a Bearer token and converts claims into AuthenticatedUser.
   * Verifies that the token's JTI is not listed in the Redis revocation blacklist (SEC-002).
   *
   * @param token - Compact JWT string.
   * @returns AuthenticatedUser if valid and not revoked, or null.
   */
  async validateToken(token: string): Promise<AuthenticatedUser | null> {
    const payload = this.tokenService.verifyToken(token);
    if (!payload) {
      return null;
    }

    // Stateful revocation check (SEC-002)
    if (payload.jti) {
      const isRevoked = await this.isTokenRevoked(payload.jti);
      if (isRevoked) {
        this.logger.warn(
          `Rejected authentication attempt with revoked token (JTI: ${payload.jti}, User: ${payload.sub})`,
        );
        return null;
      }
    }

    return {
      id: payload.sub,
      email: payload.email,
      tenantId: payload.tenantId,
      roles: payload.roles,
      permissions: payload.permissions,
      isSuperAdmin: payload.isSuperAdmin,
    };
  }
}
