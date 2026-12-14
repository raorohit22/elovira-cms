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
import { AuthorizationEngineService } from './services/authorization-engine.service';
import {
  IamRepository,
  PersistedRoleRecord,
  PersistedUserRecord,
  TenantMembershipSummary,
} from './repositories/iam.repository';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { CreateRoleDto } from './dtos/create-role.dto';
import {
  assertCallerCanAssignPermissions,
  sanitizeSelfProfileMetadata,
} from './services/iam-security.helpers';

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
  private readonly usersCache = new Map<string, { user: UserEntity; revision: number }>();
  private readonly rolesCache = new Map<string, RoleEntity>();
  private readonly tenantPermRevision = new Map<string, number>();
  private readonly repo: IamRepository;
  private readonly sessionService: IamSessionService;

  constructor(
    private readonly passwordService: PasswordService,
    private readonly tokenService: TokenService,
    private readonly redisService: RedisService,
    @Optional() private readonly dbService?: DatabaseService,
    @Optional() iamRepository?: IamRepository,
    @Optional() iamSessionService?: IamSessionService,
    @Optional() private readonly authzEngine?: AuthorizationEngineService,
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
        if (cached.user.email === email) {
          throw new ConflictException(`User with email '${dto.email}' already exists`);
        }
      }
    }

    const passwordHash = await this.passwordService.hashPassword(dto.password);
    const totalExisting = dbActive ? await this.repo.countAllUsers() : this.usersCache.size;
    const isFirstUser = totalExisting === 0;
    const normalizedTenantId = dto.tenantId.trim();

    if (!isFirstUser && (normalizedTenantId === 'system' || normalizedTenantId === 'tenant_system')) {
      throw new ForbiddenException(
        'Public registration into platform system tenants is prohibited',
      );
    }

    if (!isFirstUser && dbActive) {
      const targetTenant = await this.repo.findActiveTenantById(normalizedTenantId);
      if (!targetTenant || !targetTenant.isActive) {
        throw new ForbiddenException('Target organization is unavailable for public registration');
      }
    }

    const now = new Date();

    const user: UserEntity = {
      id: `usr_${uuidv4().replace(/-/g, '').slice(0, 16)}`,
      email,
      passwordHash,
      fullName: dto.fullName,
      tenantId: normalizedTenantId,
      roles: isFirstUser ? ['role_superadmin'] : ['role_member'],
      permissions: isFirstUser
        ? ['*']
        : ['users:read', 'tenancy:read', 'iam:me:read', 'iam:self:read', 'iam:self:write'],
      isSuperAdmin: isFirstUser,
      isActive: true,
      availableTenants: [
        { tenantId: normalizedTenantId, tenantName: normalizedTenantId, roles: isFirstUser ? ['role_superadmin'] : ['role_member'], isDefault: true },
      ],
      createdAt: now,
      updatedAt: now,
    };

    if (dbActive) {
      await this.repo.createUserWithMembership(user, isFirstUser);
    }
    await this.cacheUser(user);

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
    const enrichedUser = await this.enrichUserWithAuthzEngine(foundUser);
    await this.cacheUser(enrichedUser);
    return this.buildAuthSession(enrichedUser);
  }

  /** Rotates refresh token and mints a fresh short-lived access token. */
  async refreshSession(rawRefreshToken: string): Promise<AuthSessionResult> {
    if (!rawRefreshToken) {
      throw new UnauthorizedException('Refresh token is required');
    }

    const rotated = await this.sessionService.rotateRefreshToken(rawRefreshToken);
    const baseUser = await this.findUserByIdFull(rotated.userId, rotated.tenantId);
    if (!baseUser || !baseUser.isActive) {
      throw new UnauthorizedException('User account is unavailable or inactive');
    }

    const user = await this.enrichUserWithAuthzEngine(baseUser);
    await this.cacheUser(user);
    return this.buildAuthSession(user, rotated.nextRefreshToken);
  }

  /** Switches active tenant for an authenticated multi-tenant user and revokes prior session tokens. */
  async switchTenant(
    userId: string,
    targetTenantId: string,
    currentAccessToken?: string,
    currentRefreshToken?: string,
  ): Promise<AuthSessionResult> {
    if (!this.repo.isAvailable()) {
      const cached = this.usersCache.get(userId)?.user;
      if (!cached || cached.tenantId !== targetTenantId) {
        throw new ForbiddenException('Access denied: not a member of requested tenant');
      }
      await this.revokeToken(currentAccessToken || '', currentRefreshToken);
      return this.buildAuthSession(cached);
    }

    const ok = await this.repo.switchActiveTenant(userId, targetTenantId);
    if (!ok) {
      throw new ForbiddenException('Access denied: user does not hold active membership in target tenant');
    }

    const baseUpdated = await this.repo.loadUserByLookup({ userId }, targetTenantId);
    if (!baseUpdated || !baseUpdated.isActive) {
      throw new UnauthorizedException('User account unavailable');
    }

    const updated = await this.enrichUserWithAuthzEngine(baseUpdated);
    await this.revokeToken(currentAccessToken || '', currentRefreshToken);
    await this.cacheUser(updated);
    return this.buildAuthSession(updated);
  }

  /** Creates a new tenant-scoped role in PostgreSQL and enforces anti-escalation ceilings. */
  async createRole(dto: CreateRoleDto, tenantId: string, actor?: AuthenticatedUser): Promise<RoleEntity> {
    assertCallerCanAssignPermissions(actor, dto.permissions);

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
  async listRoles(tenantId: string, callerIsSuperAdmin = true): Promise<RoleEntity[]> {
    let rows: RoleEntity[];
    if (this.repo.isAvailable()) {
      rows = await this.repo.listRoles(tenantId);
      rows.forEach((role) => this.rolesCache.set(role.id, role));
    } else {
      rows = Array.from(this.rolesCache.values()).filter(
        (role) => role.tenantId === tenantId || role.tenantId === 'system',
      );
    }
    return callerIsSuperAdmin
      ? rows
      : rows.filter((role) => role.id !== 'role_superadmin' && !role.permissions.includes('*'));
  }

  /** Assigns a role to a user in PostgreSQL with anti-escalation checks and cache invalidation. */
  async assignRoleToUser(
    userId: string,
    roleId: string,
    actor?: AuthenticatedUser,
  ): Promise<Omit<UserEntity, 'passwordHash'>> {
    const user = await this.findUserByIdFull(userId);
    if (!user) throw new NotFoundException(`User with ID '${userId}' not found`);

    const callerIsSuperAdmin = Boolean(actor?.isSuperAdmin);
    if (actor && !callerIsSuperAdmin) {
      if (roleId === 'role_superadmin') {
        throw new ForbiddenException('Access denied: cannot assign SuperAdmin role');
      }
      if (user.isSuperAdmin || user.roles.includes('role_superadmin')) {
        throw new ForbiddenException('Access denied: cannot modify SuperAdmin user role assignments');
      }
      const inTenant =
        user.tenantId === actor.tenantId ||
        user.availableTenants?.some((t) => t.tenantId === actor.tenantId);
      if (!inTenant) {
        throw new ForbiddenException('Access denied: cannot manage users outside your organization');
      }
    }

    const roles = await this.listRoles(actor?.tenantId || user.tenantId, callerIsSuperAdmin || !actor);
    const role = roles.find((r) => r.id === roleId) || (callerIsSuperAdmin || !actor ? this.rolesCache.get(roleId) : undefined);
    if (!role) throw new NotFoundException(`Role with ID '${roleId}' not found`);

    assertCallerCanAssignPermissions(actor, role.permissions);

    if (this.repo.isAvailable()) {
      const targetTenant = actor ? actor.tenantId : user.tenantId;
      await this.repo.assignRole(userId, roleId, targetTenant);
      await this.invalidateTenantPermissions(targetTenant, userId);
      const refreshed = await this.repo.loadUserByLookup({ userId }, targetTenant);
      if (refreshed) {
        await this.cacheUser(refreshed);
        const { passwordHash: _, ...sanitized } = refreshed;
        return sanitized;
      }
    }

    if (!user.roles.includes(roleId)) {
      user.roles.push(roleId);
      user.permissions = Array.from(new Set([...user.permissions, ...role.permissions]));
      user.updatedAt = new Date();
      await this.invalidateTenantPermissions(user.tenantId, userId);
    }
    const { passwordHash: _, ...sanitized } = user;
    return sanitized;
  }

  /** Resolves safe user profile by user ID for authenticated endpoints (`GET /iam/me`). */
  async getUserById(userId: string): Promise<(AuthenticatedUser & Partial<UserEntity>) | null> {
    const baseUser = await this.findUserByIdFull(userId);
    if (!baseUser) return null;
    const user = await this.enrichUserWithAuthzEngine(baseUser);
    const { passwordHash: _, ...safe } = user;
    return safe;
  }

  /** Updates authenticated user's sanitized profile fields and returns updated profile. */
  async updateMyProfile(
    userId: string,
    payload: { firstName?: string; lastName?: string; fullName?: string; metadata?: Record<string, unknown> },
  ): Promise<(AuthenticatedUser & Partial<UserEntity>) | null> {
    const safeMetadata = sanitizeSelfProfileMetadata(payload.metadata);
    const safePayload = { ...payload, metadata: safeMetadata };
    if (this.repo.isAvailable()) {
      await this.repo.updateSelfProfile(userId, safePayload);
      return this.getUserById(userId);
    }
    const cached = this.usersCache.get(userId)?.user;
    if (!cached) return null;
    if (safePayload.fullName) cached.fullName = safePayload.fullName;
    cached.profile = { ...(cached.profile || {}), ...safeMetadata };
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

  /** Atomically advances permission revision across distributed pods immediately after RBAC mutations. */
  async invalidateTenantPermissions(tenantId: string, userId?: string): Promise<void> {
    const nextRev = await this.redisService.incr(`iam:perm_rev:${tenantId}`, 86400);
    this.tenantPermRevision.set(tenantId, nextRev);
    for (const [key, entry] of this.usersCache.entries()) {
      const matchesUser = userId ? (key === userId || key.startsWith(`${userId}:`)) : entry.user.tenantId === tenantId;
      if (matchesUser) {
        this.usersCache.delete(key);
      }
    }
  }

  /** Cryptographically validates an access JWT, checks JTI blacklist, and synchronizes live permissions. */
  async validateToken(token: string, branchId?: string): Promise<AuthenticatedUser | null> {
    const payload = this.tokenService.verifyToken(token);
    if (!payload) return null;

    if (payload.jti && (await this.isTokenRevoked(payload.jti))) {
      this.logger.warn(`Rejected revoked token (JTI: ${payload.jti}, User: ${payload.sub})`);
      return null;
    }

    const activeBranch = branchId || payload.branchId;
    if (this.repo.isAvailable()) {
      const liveUser = await this.resolveLiveUser(payload, activeBranch);
      if (!liveUser || !liveUser.isActive) {
        return null;
      }
      return {
        id: liveUser.id,
        email: liveUser.email,
        tenantId: liveUser.tenantId,
        roles: liveUser.roles,
        permissions: liveUser.permissions,
        isSuperAdmin: liveUser.isSuperAdmin,
        patientId: liveUser.patientId,
        branchId: activeBranch,
        allowedBranches: liveUser.allowedBranches,
        allowedDepartments: liveUser.allowedDepartments,
        deniedPermissions: liveUser.deniedPermissions,
        realSub: payload.realSub,
      };
    }

    return {
      id: payload.sub,
      email: payload.email,
      tenantId: payload.tenantId,
      roles: payload.roles,
      permissions: payload.permissions,
      isSuperAdmin: payload.isSuperAdmin,
      patientId: payload.patientId,
      branchId: activeBranch,
      realSub: payload.realSub,
    };
  }

  /** Enriches loaded user entity with dynamic DAG inheritance, overrides, delegations, and branch scopes. */
  private async enrichUserWithAuthzEngine(user: UserEntity, branchId?: string): Promise<UserEntity> {
    if (!this.authzEngine || !this.repo.isAvailable()) return user;
    try {
      const profile = await this.authzEngine.resolveEffectiveProfile(user.id, user.tenantId, branchId);
      const isSuper = user.isSuperAdmin || user.roles.includes('role_superadmin') || profile.roles.some((r) => r.id === 'role_superadmin');
      if (isSuper) {
        return { ...user, isSuperAdmin: true, permissions: ['*'], deniedPermissions: [], allowedBranches: ['*'], allowedDepartments: ['*'], landingRoute: '/' };
      }
      if (!profile.hasExplicitAssignments && profile.roles.length === 0) {
        return { ...user, deniedPermissions: [], allowedBranches: ['*'], allowedDepartments: ['*'], landingRoute: '/' };
      }
      const roles = profile.roles.length > 0 ? profile.roles.map((r) => r.id) : [];
      return {
        ...user,
        roles,
        permissions: profile.effectivePermissions,
        deniedPermissions: profile.deniedPermissions,
        allowedBranches: profile.allowedBranches,
        allowedDepartments: profile.allowedDepartments,
        landingRoute: profile.landingRoute || '/',
      };
    } catch (err) {
      this.logger.debug(`[IamService] AuthzEngine fallback to legacy role perms: ${(err as Error).message}`);
      return user;
    }
  }

  private async resolveLiveUser(payload: TokenPayload, branchId?: string): Promise<UserEntity | null> {
    const liveRev = await this.getLiveRevision(payload.tenantId);
    const cacheKey = branchId ? `${payload.sub}:${branchId}` : payload.sub;
    const cached = this.usersCache.get(cacheKey);

    if (
      cached &&
      cached.revision === liveRev &&
      cached.user.tenantId === payload.tenantId
    ) {
      return cached.user;
    }

    const baseUser = await this.repo.loadUserByLookup({ userId: payload.sub }, payload.tenantId);
    if (!baseUser) return null;
    const enriched = await this.enrichUserWithAuthzEngine(baseUser, branchId);
    this.usersCache.set(cacheKey, { user: enriched, revision: liveRev });
    return enriched;
  }

  private async getLiveRevision(tenantId: string): Promise<number> {
    const revRaw = await this.redisService.get(`iam:perm_rev:${tenantId}`).catch(() => null);
    return revRaw ? parseInt(revRaw, 10) || 0 : (this.tenantPermRevision.get(tenantId) || 0);
  }

  private async cacheUser(user: UserEntity): Promise<void> {
    const rev = await this.getLiveRevision(user.tenantId);
    this.usersCache.set(user.id, { user, revision: rev });
  }

  /** Queries authoritative PostgreSQL first when DB is active, falling back to memory only offline. */
  private async findUserForLogin(email: string): Promise<UserEntity | null> {
    if (this.repo.isAvailable()) {
      return this.repo.loadUserByLookup({ email });
    }
    for (const entry of this.usersCache.values()) {
      if (entry.user.email === email) return entry.user;
    }
    return null;
  }

  private async findUserByIdFull(userId: string, tenantId?: string): Promise<UserEntity | null> {
    if (this.repo.isAvailable()) {
      return this.repo.loadUserByLookup({ userId }, tenantId);
    }
    return this.usersCache.get(userId)?.user || null;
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
      patientId: user.patientId,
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
