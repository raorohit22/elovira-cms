/**
 * @fileoverview Identity and Access Management (IAM) Controller
 * @module modules/iam/iam.controller
 * @description
 * RESTful API endpoints for user authentication, registration, session inspection,
 * tenant-scoped role administration, permissions matrix, and API key machine credentials.
 */

import {
  Controller,
  Post,
  Get,
  Patch,
  Put,
  Delete,
  Body,
  Param,
  Query,
  Headers,
  Req,
  Res,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { AuthSessionResult, IamService } from './iam.service';
import { ApiKeyService } from './services/api-key.service';
import { UserManagementService } from './services/user-management.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { CreateRoleDto } from './dtos/create-role.dto';
import { AssignRoleDto } from './dtos/assign-role.dto';
import { CreateApiKeyDto } from './dtos/create-api-key.dto';
import { CreateUserDto } from './dtos/create-user.dto';
import { CANONICAL_PERMISSION_CATALOG } from './constants/permission-catalog';
import { UpdateUserDto } from './dtos/update-user.dto';
import { UpdateMyProfileDto } from './dtos/update-my-profile.dto';
import { randomBytes } from 'crypto';
import { Public } from '../../common/decorators/public.decorator';
import { AllowWhenLocked } from '../../common/decorators/allow-when-locked.decorator';
import { AllowWhenPasswordResetRequired } from '../../common/decorators/allow-when-password-reset-required.decorator';
import {
  RequireAnyPermission,
  RequirePermissions,
  SelfService,
} from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

const REFRESH_COOKIE_NAME = 'elovira_refresh_token';
const DEVICE_COOKIE_NAME = 'elovira_device_id';
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
const ONE_YEAR_MS = 365 * 24 * 60 * 60 * 1000;

/** Extracts a named cookie value from the HTTP `Cookie` header without extra dependencies. */
function extractCookie(req: Request, cookieName: string): string | undefined {
  const header = req.headers?.cookie;
  if (!header) return undefined;
  for (const part of header.split(';')) {
    const [rawKey, ...rest] = part.trim().split('=');
    if (rawKey === cookieName) {
      return decodeURIComponent(rest.join('='));
    }
  }
  return undefined;
}

@ApiTags('IAM & Authorization')
@Controller('iam')
export class IamController {
  constructor(
    private readonly iamService: IamService,
    private readonly apiKeyService: ApiKeyService,
    private readonly userManagementService: UserManagementService,
  ) {}

  private attachRefreshCookie(res: Response, session: AuthSessionResult) {
    res.cookie(REFRESH_COOKIE_NAME, session.refreshToken, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'strict',
      path: '/',
      maxAge: SEVEN_DAYS_MS,
    });

    const { refreshToken: _, ...publicResponse } = session;
    return publicResponse;
  }

  private ensureDeviceCookie(req: Request, res: Response): { deviceFingerprint: string; isRegisteredToken: boolean } {
    const existing = extractCookie(req, DEVICE_COOKIE_NAME);
    if (existing && /^dev_[a-f0-9]{16,32}$/.test(existing)) {
      return { deviceFingerprint: existing, isRegisteredToken: true };
    }
    const generated = `dev_${randomBytes(12).toString('hex')}`;
    res.cookie(DEVICE_COOKIE_NAME, generated, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === 'true',
      sameSite: 'strict',
      path: '/',
      maxAge: ONE_YEAR_MS,
    });
    return { deviceFingerprint: generated, isRegisteredToken: false };
  }

  /**
   * Registers a new tenant user account.
   */
  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user account' })
  async register(@Body() dto: RegisterDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const dev = this.ensureDeviceCookie(req, res);
    const session = await this.iamService.register(dto, dev);
    return this.attachRefreshCookie(res, session);
  }

  /**
   * Authenticates user credentials and issues a signed session token + HttpOnly refresh cookie.
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and receive token' })
  async login(@Body() dto: LoginDto, @Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const existingDev = extractCookie(req, DEVICE_COOKIE_NAME);
    const hasExisting = Boolean(existingDev && /^dev_[a-f0-9]{16,32}$/.test(existingDev));
    const deviceFingerprint = hasExisting ? existingDev! : `dev_${randomBytes(12).toString('hex')}`;
    const session = await this.iamService.login(dto, {
      deviceFingerprint,
      isRegisteredToken: hasExisting,
    });
    if (!hasExisting) {
      res.cookie(DEVICE_COOKIE_NAME, deviceFingerprint, {
        httpOnly: true,
        secure: process.env.COOKIE_SECURE === 'true',
        sameSite: 'strict',
        path: '/',
        maxAge: ONE_YEAR_MS,
      });
    }
    return this.attachRefreshCookie(res, session);
  }

  /**
   * Rotates the HttpOnly refresh cookie and issues a fresh 15m access JWT.
   */
  @Public()
  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Refresh access token using rotated HttpOnly refresh cookie' })
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const refreshToken = extractCookie(req, REFRESH_COOKIE_NAME) || '';
    const session = await this.iamService.refreshSession(refreshToken);
    return this.attachRefreshCookie(res, session);
  }

  /**
   * Switches the active tenant workspace for an authenticated multi-tenant user.
   */
  @Post('switch-tenant')
  @ApiBearerAuth()
  @SelfService()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Switch active tenant membership, revoke old tokens, and re-issue access token' })
  async switchTenant(
    @CurrentUser() user: AuthenticatedUser,
    @Body('tenantId') tenantId: string,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @Headers('authorization') authHeader?: string,
  ) {
    const currentAccessToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7).trim() : '';
    const currentRefreshToken = extractCookie(req, REFRESH_COOKIE_NAME);
    const session = await this.iamService.switchTenant(
      user.id,
      tenantId,
      currentAccessToken,
      currentRefreshToken,
    );
    return this.attachRefreshCookie(res, session);
  }

  /**
   * Inspects the currently authenticated user profile and permissions.
   */
  @Get('me')
  @ApiBearerAuth()
  @SelfService()
  @AllowWhenPasswordResetRequired()
  @ApiOperation({ summary: 'Get profile and permissions of authenticated user' })
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    return (await this.iamService.getUserById(user.id)) || user;
  }

  /** Updates the authenticated user's profile and non-privileged metadata in PostgreSQL. */
  @Patch('me')
  @ApiBearerAuth()
  @SelfService()
  @ApiOperation({ summary: 'Update profile metadata of authenticated user' })
  async updateMe(
    @CurrentUser() user: AuthenticatedUser,
    @Body() body: UpdateMyProfileDto,
  ) {
    return this.iamService.updateMyProfile(user.id, body);
  }

  /** Lists active device sessions for the authenticated user. */
  @Get('me/sessions')
  @ApiBearerAuth()
  @SelfService()
  @ApiOperation({ summary: 'List active device sessions of authenticated user' })
  async listMySessions(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    return this.iamService.listMySessions(user.id, tenantId || user.tenantId || 'system');
  }

  /** Revokes a tracked device session for the authenticated user. */
  @Delete('me/sessions/:id')
  @ApiBearerAuth()
  @SelfService()
  @ApiOperation({ summary: 'Revoke a specific device session' })
  async revokeMySession(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Param('id') id: string,
  ) {
    await this.iamService.revokeMySession(user.id, tenantId || user.tenantId || 'system', id);
    return { success: true };
  }

  /** Logs out all non-current tracked device sessions for the authenticated user. */
  @Post('me/sessions/logout-all')
  @ApiBearerAuth()
  @SelfService()
  @ApiOperation({ summary: 'Revoke all secondary device sessions' })
  async revokeAllMySessions(@CurrentUser() user: AuthenticatedUser, @CurrentTenant() tenantId: string) {
    await this.iamService.revokeAllMySessions(user.id, tenantId || user.tenantId || 'system');
    return { success: true };
  }

  /**
   * Creates a new role with specific permissions scoped to the caller's tenant.
   */
  @Post('roles')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:create')
  @ApiOperation({ summary: 'Create a new tenant-scoped role' })
  async createRole(
    @Body() dto: CreateRoleDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.iamService.createRole(dto, tenantId || 'system', actor);
  }

  /**
   * Lists roles visible within the current tenant scope.
   */
  @Get('roles')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:read')
  @ApiOperation({ summary: 'List roles in current tenant scope' })
  async listRoles(@CurrentTenant() tenantId: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.iamService.listRoles(tenantId || 'system', Boolean(actor?.isSuperAdmin));
  }

  /**
   * Updates an existing role's name, description, or permissions.
   */
  @Patch('roles/:id')
  @ApiBearerAuth()
  @RequireAnyPermission('iam:roles:write', 'iam:roles:create')
  @ApiOperation({ summary: 'Update an existing role' })
  async updateRole(
    @Param('id') id: string,
    @Body() dto: Partial<CreateRoleDto>,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.updateRole(
      tenantId || 'system',
      id,
      dto.name,
      dto.description,
      dto.permissions,
      Boolean(actor?.isSuperAdmin),
      actor,
    );
  }

  /**
   * Deletes a custom non-system role.
   */
  @Delete('roles/:id')
  @ApiBearerAuth()
  @RequireAnyPermission('iam:roles:delete', 'iam:roles:write', 'iam:roles:create')
  @ApiOperation({ summary: 'Delete a custom non-system role' })
  async deleteRole(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    await this.userManagementService.deleteRole(tenantId || 'system', id, Boolean(actor?.isSuperAdmin));
    return { success: true };
  }

  /**
   * Retrieves granular permissions matrix for a role.
   */
  @Get('roles/:roleNameOrId/matrix')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:read')
  @ApiOperation({ summary: 'Get granular permissions matrix for a role' })
  async getRolePermissionsMatrix(
    @Param('roleNameOrId') roleNameOrId: string,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.getRolePermissionsMatrix(
      tenantId || 'system',
      roleNameOrId,
      Boolean(actor?.isSuperAdmin),
    );
  }

  /**
   * Persists granular permissions matrix for a role into PostgreSQL.
   */
  @Put('roles/:roleNameOrId/matrix')
  @ApiBearerAuth()
  @RequireAnyPermission('iam:roles:write', 'iam:roles:create')
  @ApiOperation({ summary: 'Save granular permissions matrix for a role' })
  async saveRolePermissionsMatrix(
    @Param('roleNameOrId') roleNameOrId: string,
    @Body('sections') sections: any[],
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.saveRolePermissionsMatrix(
      tenantId || 'system',
      roleNameOrId,
      sections,
      Boolean(actor?.isSuperAdmin),
      actor,
    );
  }

  /**
   * Lists system catalog permissions (canonical domain.resource.action + legacy domain:resource:action keys).
   */
  @Get('permissions')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:read')
  @ApiOperation({ summary: 'List system catalog permissions' })
  async listPermissions() {
    const set = new Set<string>();
    for (const item of CANONICAL_PERMISSION_CATALOG) {
      set.add(item.key);
      if (item.legacyKey) {
        set.add(item.legacyKey);
      }
    }
    for (const extra of [
      'clinic:dashboard:read', 'clinic:practitioners:write',
      'clinic:doctor-portal:read', 'clinic:doctor-portal:write',
      'clinic:lab:verify', 'clinic:support:write',
      'iam:roles:read', 'iam:roles:create', 'iam:roles:write', 'iam:users:assign-role',
      'iam:me:read', 'iam:self:read', 'iam:self:write',
      'localization:read', 'localization:write',
      'metadata:read', 'metadata:write',
      'backup:read', 'backup:write',
    ]) {
      set.add(extra);
    }
    return Array.from(set);
  }

  /**
   * Lists paginated users with assigned roles and permissions.
   */
  @Get('users')
  @ApiBearerAuth()
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'List paginated users with roles and permissions' })
  async listUsers(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.userManagementService.listUsers(
      tenantId || 'system',
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      search,
      Boolean(actor?.isSuperAdmin),
    );
  }

  /**
   * Fetches a single organization user with assigned roles and resolved permissions.
   */
  @Get('users/:id')
  @ApiBearerAuth()
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'Get user details and assigned roles' })
  async getUser(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.getUser(
      tenantId || 'system',
      id,
      Boolean(actor?.isSuperAdmin),
    );
  }

  /**
   * Provisions a new organization user account and assigns one or more RBAC roles.
   */
  @Post('users')
  @ApiBearerAuth()
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Create user account with RBAC role assignments' })
  async createUser(
    @Body() dto: CreateUserDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.createUser(
      tenantId || 'system',
      dto,
      Boolean(actor?.isSuperAdmin),
      actor,
    );
  }

  /**
   * Updates user profile, status, password, or assigned RBAC roles.
   */
  @Patch('users/:id')
  @ApiBearerAuth()
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Update user details or assigned roles' })
  async updateUser(
    @Param('id') id: string,
    @Body() dto: UpdateUserDto,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.updateUser(
      tenantId || 'system',
      id,
      dto,
      actor?.id,
      Boolean(actor?.isSuperAdmin),
      actor,
    );
  }

  /**
   * Removes (or deactivates when referenced in audit/clinical history) an organization user.
   */
  @Delete('users/:id')
  @ApiBearerAuth()
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Delete or deactivate organization user' })
  async deleteUser(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    return this.userManagementService.deleteUser(
      tenantId || 'system',
      id,
      actor?.id,
      Boolean(actor?.isSuperAdmin),
    );
  }

  /**
   * Submits a self-service GDPR account deletion request for the signed-in user.
   */
  @Post('me/deletion-request')
  @ApiBearerAuth()
  @SelfService()
  @ApiOperation({ summary: 'Submit self-service GDPR account erasure request' })
  async submitMyDeletionRequest(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Body('reason') reason?: string,
  ) {
    return this.userManagementService.createDeletionRequest(
      tenantId || 'system',
      user.email,
      reason || 'Self-service account deletion request',
      user.id,
    );
  }

  /**
   * Lists GDPR Subject Access Requests / Account Deletion requests.
   */
  @Get('deletion-requests')
  @ApiBearerAuth()
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'List GDPR account deletion requests' })
  async listDeletionRequests(@CurrentTenant() tenantId: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.userManagementService.listDeletionRequests(tenantId || 'system', Boolean(actor?.isSuperAdmin));
  }

  /**
   * Submits an account deletion request.
   */
  @Post('deletion-requests')
  @ApiBearerAuth()
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Submit an account deletion request' })
  async createDeletionRequest(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Body('userName') userName: string,
    @Body('reason') reason: string,
    @Body('userId') userId?: string,
  ) {
    return this.userManagementService.createDeletionRequest(tenantId || 'system', userName, reason, userId || user.id);
  }

  /**
   * Cancels or completes an account deletion request.
   */
  @Delete('deletion-requests/:id')
  @ApiBearerAuth()
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Cancel or complete an account deletion request' })
  async removeDeletionRequest(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
  ) {
    await this.userManagementService.removeDeletionRequest(tenantId || 'system', id, Boolean(actor?.isSuperAdmin));
    return { success: true };
  }

  /**
   * Verifies and modifies user password.
   */
  @Post('change-password')
  @ApiBearerAuth()
  @SelfService()
  @AllowWhenPasswordResetRequired()
  @ApiOperation({ summary: 'Change user password' })
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Body() dto: { currentPassword: string; newPassword: string },
  ) {
    await this.userManagementService.changePassword(user.id, dto.currentPassword, dto.newPassword, tenantId || 'system');
    return { success: true, message: 'Password successfully updated' };
  }

  /**
   * Assigns a role to a user within the tenant.
   */
  @Post('users/assign-role')
  @ApiBearerAuth()
  @RequirePermissions('iam:users:assign-role')
  @ApiOperation({ summary: 'Assign a role to a user' })
  async assignRole(@Body() dto: AssignRoleDto, @CurrentUser() actor: AuthenticatedUser) {
    return this.iamService.assignRoleToUser(dto.userId, dto.roleId, actor);
  }

  /**
   * Mints a machine-to-machine API key.
   */
  @Post('api-keys')
  @ApiBearerAuth()
  @RequirePermissions('iam:api-keys:write')
  @ApiOperation({ summary: 'Create an API key for machine-to-machine auth' })
  async createApiKey(
    @Body() dto: CreateApiKeyDto,
    @CurrentTenant() tenantId: string,
  ) {
    const expiresAt = dto.expiresAt ? new Date(dto.expiresAt) : undefined;
    return this.apiKeyService.createApiKey(tenantId || 'system', dto.name, dto.permissions, expiresAt);
  }

  /**
   * Lists active API keys (masked) for current tenant.
   */
  @Get('api-keys')
  @ApiBearerAuth()
  @RequirePermissions('iam:api-keys:read')
  @ApiOperation({ summary: 'List API keys in tenant' })
  async listApiKeys(@CurrentTenant() tenantId: string) {
    return this.apiKeyService.listApiKeys(tenantId || 'system');
  }

  /**
   * Revokes an API key.
   */
  @Delete('api-keys/:id')
  @ApiBearerAuth()
  @RequirePermissions('iam:api-keys:write')
  @ApiOperation({ summary: 'Revoke an API key' })
  async revokeApiKey(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.apiKeyService.revokeApiKey(tenantId || 'system', id);
    return { success: true };
  }

  /**
   * Revokes the active session token and terminates user session (SEC-002).
   */
  @Post('logout')
  @ApiBearerAuth()
  @SelfService()
  @AllowWhenLocked()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke active session token and clear refresh cookie' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
    @CurrentUser() user?: AuthenticatedUser,
    @Headers('authorization') authHeader?: string,
  ) {
    const refreshToken = extractCookie(req, REFRESH_COOKIE_NAME);
    const accessToken =
      authHeader && authHeader.startsWith('Bearer ') ? authHeader.substring(7).trim() : '';
    await this.iamService.revokeToken(accessToken, refreshToken, user?.sid);
    res.clearCookie(REFRESH_COOKIE_NAME, { path: '/' });
    return { success: true, message: 'Session token successfully revoked' };
  }
}
