/**
 * @fileoverview Identity and Access Management (IAM) Controller
 * @module modules/iam/iam.controller
 * @description
 * RESTful API endpoints for user authentication, registration, session inspection,
 * tenant-scoped role administration, and API key machine credentials.
 */

import { Controller, Post, Get, Delete, Body, Param, Headers, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IamService } from './iam.service';
import { ApiKeyService } from './services/api-key.service';
import { RegisterDto } from './dtos/register.dto';
import { LoginDto } from './dtos/login.dto';
import { CreateRoleDto } from './dtos/create-role.dto';
import { AssignRoleDto } from './dtos/assign-role.dto';
import { CreateApiKeyDto } from './dtos/create-api-key.dto';
import { Public } from '../../common/decorators/public.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('IAM & Authorization')
@Controller('iam')
export class IamController {
  constructor(
    private readonly iamService: IamService,
    private readonly apiKeyService: ApiKeyService,
  ) {}

  /**
   * Registers a new tenant user account.
   * Publicly accessible endpoint (exempt from DefaultDenyAuthGuard).
   */
  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user account' })
  async register(@Body() dto: RegisterDto) {
    return this.iamService.register(dto);
  }

  /**
   * Authenticates user credentials and issues a signed session token.
   * Publicly accessible endpoint; returns HTTP 200 OK.
   */
  @Public()
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate user and receive token' })
  async login(@Body() dto: LoginDto) {
    return this.iamService.login(dto);
  }

  /**
   * Inspects the currently authenticated user profile and permissions.
   */
  @Get('me')
  @ApiBearerAuth()
  @RequirePermissions('iam:me:read')
  @ApiOperation({ summary: 'Get profile and permissions of authenticated user' })
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    return user;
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
  ) {
    return this.iamService.createRole(dto, tenantId || 'system');
  }

  /**
   * Lists roles visible within the current tenant scope.
   */
  @Get('roles')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:read')
  @ApiOperation({ summary: 'List roles in current tenant scope' })
  async listRoles(@CurrentTenant() tenantId: string) {
    return this.iamService.listRoles(tenantId || 'system');
  }

  /**
   * Assigns a role to a user within the tenant.
   */
  @Post('users/assign-role')
  @ApiBearerAuth()
  @RequirePermissions('iam:users:assign-role')
  @ApiOperation({ summary: 'Assign a role to a user' })
  async assignRole(@Body() dto: AssignRoleDto) {
    return this.iamService.assignRoleToUser(dto.userId, dto.roleId);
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
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Revoke active session token and logout' })
  async logout(@Headers('authorization') authHeader?: string) {
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.substring(7).trim();
      await this.iamService.revokeToken(token);
    }
    return { success: true, message: 'Session token successfully revoked' };
  }

}
