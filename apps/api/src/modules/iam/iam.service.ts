/**
 * @fileoverview Identity and Access Management (IAM) Core Service
 * @module modules/iam/iam.service
 * @description
 * Orchestrates user registration, authentication, rotated refresh sessions,
 * tenant switching, RBAC role assignments, and distributed token validation.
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
import { v4 as uuidv4 } from 'uuid';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { RedisService } from '../../infrastructure/redis/redis.service';
import { AuthenticatedUser } from '../../common/types/auth.types';
import { PasswordService } from './services/password.service';
import { TokenService, TokenPayload } from './services/token.service';
import { IamSessionService } from './services/iam-session.service';
import {
  IamRepository,
  PersistedRoleRecord,
  PersistedUserRecord,
  TenantMembershipSummary,
} from './repositories/iam.repository';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { CreateRoleDto } from './dtos/create-role.dto';

export type UserEntity = PersistedUserRecord;
export type RoleEntity = PersistedRoleRecord;

export interface AuthSessionResult {
  user: Omit<UserEntity, 'passwordHash'>;
  token: string;
  accessToken: string;
  tokenTtlMs: number;
  availableTenants: TenantMembershipSummary[];
  refreshToken: string;
}

@Injectable()
export class IamService {
  private readonly logger = new Logger(IamService.name);
  private readonly usersCache = new Map<string, UserEntity>();
  private readonly rolesCache = new Map<string, RoleEntity>();
  private readonly repo: IamRepository;
  private readonly sessionService: IamSessionService;

  constructor(
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly redisService: RedisService,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() iamRepository?: IamRepository,
    @Optional() iamSessionService?: IamSessionService,
  ) {
    this.repo = iamRepository || new IamRepository(dbService);
    this.sessionService = iamSessionService || new IamSessionService(redisService, tokenService);
    this.seedDefaultRoles();
  }

  /** Seeds system superadmin role in memory for standalone unit-test mode. */
  private seedDefaultRoles(): void {
    this.rolesCache.set('role_superadmin', {
      id: 'role_superadmin',
      name: 'Super Administrator',
      tenantId: 'system',
      permissions: ['*'],
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  /** Registers a new user against PostgreSQL (when available) and mints initial session tokens. */
  async register(dto: RegisterDto): Promise<AuthSessionResult> {
    const email = dto.email.toLowerCase();
    const dbActive = this.repo.isAvailable();

    if (dbActive) {
      const existingId = await this.repo.findUserIdByEmail(email);
      if (existingId) {
        throw new ConflictException(`User with email '${dto.email}' already exists`);
      }
    } else {
      for (const cached of this.usersCache.values()) {
        if (cached.email === email) {
          throw new ConflictException(`User with email '${dto.email}' already exists`);
        }
      }
    }

    const passwordHash = await this.passwordService.hashPassword(dto.password);
    const totalExisting = dbActive ? await this.repo.countAllUsers() : this.usersCache.size;
    const isFirstUser = totalExisting === 0;
    const now = new Date();

    const user: UserEntity = {
      id: `usr_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
      email,
      passwordHash,
      fullName: dto.fullName,
      tenantId: dto.tenantId,
      roles: isFirstUser ? ['role_superadmin'] : ['role_member'],
      permissions: isFirstUser
        ? ['*']
        : ['users:read', 'tenancy:read', 'iam:me:read', 'iam:self:read', 'iam:self:write'],
      isSuperAdmin: isFirstUser,
      isActive: true,
      availableTenants: [
        { tenantId: dto.tenantId, tenantName: dto.tenantId, roles: isFirstUser ? ['role_superadmin'] : ['role_member'], isDefault: true },
      ],
      createdAt: now,
      updatedAt: now,
    };

    if (dbActive) {
      await this.repo.createUserWithMembership(user);
    }
    this.usersCache.set(user.id, user);

    return this.buildAuthSession(user);
  }

  /** Authenticates user credentials against authoritative store and enforces lockout protection. */
  async login(dto: LoginDto): Promise<AuthSessionResult> {
    const email = dto.email.toLowerCase();
    if (await this.sessionService.assertNotLocked(email)) {
      throw new ForbiddenException(
        'Account is temporarily locked due to multiple failed login attempts. Please try again after 5 minutes.',
      );
    }

    const foundUser = await this.findUserForLogin(email);
    if (!foundUser || !foundUser.isActive) {
      await this.sessionService.recordFailedAttempt(email);
      throw new UnauthorizedException('Invalid login credentials');
    }

    const validPassword = await this.passwordService.verifyPassword(dto.password, foundUser.passwordHash);
    if (!validPassword) {
      await this.sessionService.recordFailedAttempt(email);
      throw new UnauthorizedException('Invalid login credentials');
    }

    await this.sessionService.clearFailedAttempts(email);
    this.usersCache.set(foundUser.id, foundUser);
    return this.buildAuthSession(foundUser);
  }

  /** Rotates refresh token and mints a fresh short-lived access token. */
  async refreshSession(rawRefreshToken: string): Promise<AuthSessionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const rotated = await this.sessionService.rotateRefreshToken(rawRefreshToken);
    const user = await this.findUserByIdFull(rotated.userId, rotated.tenantId);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('User account is unavailable or inactive');
    }

    this.usersCache.set(user.id, user);
    return this.buildAuthSession(user, rotated.nextRefreshToken);
  }

  /** Switches active tenant for an authenticated multi-tenant user after checking membership. */
  async switchTenant(userId: string, targetTenantId: string): Promise<AuthSessionResult> {
    if (!this.repo.isAvailable()) {
      const cached = this.usersCache.get(userId);
      if (!cached || cached.tenantId !== targetTenantId) {
        throw new ForbiddenException('Access denied: not a member of requested tenant');
      }
      return this.buildAuthSession(cached);
    }

    const ok = await this.repo.switchActiveTenant(userId, targetTenantId);
    if (!ok) {
      throw new ForbiddenException('Access denied: user does not hold active membership in target tenant');
    }

    const updated = await this.repo.loadUserByLookup({ userId }, targetTenantId);
    if (!updated || !updated.isActive) {
      throw new UnauthorizedException('User account unavailable');
    }

    this.usersCache.set(updated.id, updated);
    return this.buildAuthSession(updated);
  }

  /** Creates a new tenant-scoped role in PostgreSQL and updates cache. */
  async createRole(dto: CreateRoleDto, tenantId: string): Promise<RoleEntity> {
    const now = new Date();
    const role: RoleEntity = {
      id: `role_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
      name: dto.name,
      description: dto.description,
      tenantId,
      permissions: dto.permissions,
      createdAt: now,
      updatedAt: now,
    };

    if (this.repo.isAvailable()) {
      await this.repo.createRole(role);
    }
    this.rolesCache.set(role.id, role);
    return role;
  }

  /** Lists roles visible to the tenant scope from authoritative PostgreSQL store. */
  async listRoles(tenantId: string): Promise<RoleEntity[]> {
    if (this.repo.isAvailable()) {
      const rows = await this.repo.listRoles(tenantId);
      rows.forEach((role) => this.rolesCache.set(role.id, role));
      return rows;
    }

    return Array.from(this.rolesCache.values()).filter(
      (role) => role.tenantId === tenantId || role.tenantId === 'system',
    );
  }

  /** Assigns a role to a user in PostgreSQL and refreshes permission claims. */
  async assignRoleToUser(
    userId: string,
    roleId: string,
  ): Promise<Omit<UserEntity, 'passwordHash'>> {
    const user = await this.findUserByIdFull(userId);
    if (!user) throw new NotFoundException(`User with ID '${userId}' not found`);

    const roles = await this.listRoles(user.tenantId);
    const role = roles.find((r) => r.id === roleId) || this.rolesCache.get(roleId);
    if (!role) throw new NotFoundException(`Role with ID '${roleId}' not found`);

    if (this.repo.isAvailable()) {
      await this.repo.assignRole(userId, roleId, user.tenantId);
      const refreshed = await this.repo.loadUserByLookup({ userId }, user.tenantId);
      if (refreshed) {
        this.usersCache.set(userId, refreshed);
        const { passwordHash: _, ...sanitized } = refreshed;
        return sanitized;
      }
    }

    if (!user.roles.includes(roleId)) {
      user.roles.push(roleId);
      user.permissions = Array.from(new Set([...user.permissions, ...role.permissions]));
      user.updatedAt = new Date();
    }
    const { passwordHash: _, ...sanitized } = user;
    return sanitized;
  }

  /** Resolves safe user profile by user ID for authenticated endpoints (`GET /iam/me`). */
  async getUserById(userId: string): Promise<(AuthenticatedUser & Partial<UserEntity>) | null> {
    const user = await this.findUserByIdFull(userId);
    if (!user) return null;
    const { passwordHash: _, ...safe } = user;
    return safe;
  }

  /** Updates authenticated user's profile fields and returns updated profile. */
  async updateMyProfile(
    userId: string,
    payload: { firstName?: string; lastName?: string; fullName?: string; metadata?: Record<string, unknown> },
  ): Promise<(AuthenticatedUser & Partial<UserEntity>) | null> {
    if (this.repo.isAvailable()) {
      await this.repo.updateSelfProfile(userId, payload);
      return this.getUserById(userId);
    }
    const cached = this.usersCache.get(userId);
    if (!cached) return null;
    if (payload.fullName) cached.fullName = payload.fullName;
    cached.profile = { ...(cached.profile || {}), ...(payload.metadata || {}) };
    const { passwordHash: _, ...safe } = cached;
    return safe;
  }

  /** Lists active tracked sessions/devices for the current user. */
  async listMySessions(userId: string, tenantId = 'system'): Promise<Array<Record<string, unknown>>> {
    return this.repo.isAvailable() ? this.repo.listUserSessions(userId, tenantId) : [];
  }

  /** Revokes a tracked device session for the current user. */
  async revokeMySession(userId: string, tenantId: string, sessionId: string): Promise<void> {
    if (this.repo.isAvailable()) await this.repo.revokeUserSession(userId, tenantId, sessionId);
  }

  /** Revokes all secondary device sessions for the current user. */
  async revokeAllMySessions(userId: string, tenantId: string): Promise<void> {
    if (this.repo.isAvailable()) await this.repo.revokeAllUserSessions(userId, tenantId);
  }

  /** Revokes an active access token JTI and optional refresh token on logout. */
  async revokeToken(token: string, refreshToken?: string): Promise<boolean> {
    await this.sessionService.revokeRefreshToken(refreshToken);
    if (!token) return false;
    return this.sessionService.revokeAccessToken(token);
  }

  /** Checks whether a token JTI appears on the Redis revocation blacklist. */
  async isTokenRevoked(jti: string): Promise<boolean> {
    return this.sessionService.isAccessTokenRevoked(jti);
  }

  /** Cryptographically validates an access JWT and rejects blacklisted JTIs. */
  async validateToken(token: string): Promise<AuthenticatedUser | null> {
    const payload = this.tokenService.verifyToken(token);
    if (!payload) return null;

    if (payload.jti && (await this.isTokenRevoked(payload.jti))) {
      this.logger.warn(`Rejected revoked token (JTI: ${payload.jti}, User: ${payload.sub})`);
      return null;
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

  /** Queries authoritative PostgreSQL first when DB is active, falling back to memory only offline. */
  private async findUserForLogin(email: string): Promise<UserEntity | null> {
    if (this.repo.isAvailable()) {
      return this.repo.loadUserByLookup({ email });
    }
    for (const user of this.usersCache.values()) {
      if (user.email === email) return user;
    }
    return null;
  }

  private async findUserByIdFull(userId: string, tenantId?: string): Promise<UserEntity | null> {
    if (this.repo.isAvailable()) {
      return this.repo.loadUserByLookup({ userId }, tenantId);
    }
    return this.usersCache.get(userId) || null;
  }

  private async buildAuthSession(
    user: UserEntity,
    overrideRefreshToken?: string,
  ): Promise<AuthSessionResult> {
    const payload: TokenPayload = {
      sub: user.id,
      email: user.email,
      tenantId: user.tenantId,
      roles: user.roles,
      permissions: user.permissions,
      isSuperAdmin: user.isSuperAdmin,
    };

    const token = this.tokenService.generateToken(payload);
    const refreshToken =
      overrideRefreshToken || (await this.sessionService.issueRefreshToken(user.id, user.tenantId));
    const { passwordHash: _, ...sanitizedUser } = user;

    return {
      user: sanitizedUser,
      token,
      accessToken: token,
      tokenTtlMs: this.tokenService.getDefaultTtlMs(),
      availableTenants: user.availableTenants,
      refreshToken,
    };
  }
}
