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
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { IamService } from './iam.service';
import { ApiKeyService } from './services/api-key.service';
import { UserManagementService } from './services/user-management.service';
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
    private readonly userManagementService: UserManagementService,
  ) {}

  /**
   * Registers a new tenant user account.
   */
  @Public()
  @Post('register')
  @ApiOperation({ summary: 'Register a new user account' })
  async register(@Body() dto: RegisterDto) {
    return this.iamService.register(dto);
  }

  /**
   * Authenticates user credentials and issues a signed session token.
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
   * Updates an existing role's name, description, or permissions.
   */
  @Patch('roles/:id')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:create')
  @ApiOperation({ summary: 'Update an existing role' })
  async updateRole(
    @Param('id') id: string,
    @Body() dto: Partial<CreateRoleDto>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.userManagementService.updateRole(tenantId || 'system', id, dto.name, dto.description, dto.permissions);
  }

  /**
   * Deletes a custom non-system role.
   */
  @Delete('roles/:id')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:create')
  @ApiOperation({ summary: 'Delete a custom non-system role' })
  async deleteRole(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    await this.userManagementService.deleteRole(tenantId || 'system', id);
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
  ) {
    return this.userManagementService.getRolePermissionsMatrix(tenantId || 'system', roleNameOrId);
  }

  /**
   * Persists granular permissions matrix for a role into PostgreSQL.
   */
  @Put('roles/:roleNameOrId/matrix')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:create')
  @ApiOperation({ summary: 'Save granular permissions matrix for a role' })
  async saveRolePermissionsMatrix(
    @Param('roleNameOrId') roleNameOrId: string,
    @Body('sections') sections: any[],
    @CurrentTenant() tenantId: string,
  ) {
    return this.userManagementService.saveRolePermissionsMatrix(tenantId || 'system', roleNameOrId, sections);
  }

  /**
   * Lists system catalog permissions.
   */
  @Get('permissions')
  @ApiBearerAuth()
  @RequirePermissions('iam:roles:read')
  @ApiOperation({ summary: 'List system catalog permissions' })
  async listPermissions() {
    return [
      'clinic:doctors:create', 'clinic:doctors:edit', 'clinic:doctors:delete', 'clinic:doctors:view',
      'clinic:patients:create', 'clinic:patients:edit', 'clinic:patients:delete', 'clinic:patients:view',
      'clinic:appointments:create', 'clinic:appointments:edit', 'clinic:appointments:delete', 'clinic:appointments:view',
      'hrm:staffs:create', 'hrm:staffs:edit', 'hrm:staffs:delete', 'hrm:staffs:view',
      'finance:expenses:create', 'finance:expenses:edit', 'finance:expenses:delete', 'finance:expenses:view',
      'admin:reports:create', 'admin:reports:edit', 'admin:reports:delete', 'admin:reports:view',
    ];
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
    @Query('page') page?: string,
    @Query('limit') limit?: string,
    @Query('search') search?: string,
  ) {
    return this.userManagementService.listUsers(
      tenantId || 'system',
      page ? parseInt(page, 10) : 1,
      limit ? parseInt(limit, 10) : 20,
      search,
    );
  }

  /**
   * Lists GDPR Subject Access Requests / Account Deletion requests.
   */
  @Get('deletion-requests')
  @ApiBearerAuth()
  @RequirePermissions('users:read')
  @ApiOperation({ summary: 'List GDPR account deletion requests' })
  async listDeletionRequests(@CurrentTenant() tenantId: string) {
    return this.userManagementService.listDeletionRequests(tenantId || 'system');
  }

  /**
   * Submits an account deletion request.
   */
  @Post('deletion-requests')
  @ApiBearerAuth()
  @RequirePermissions('users:write')
  @ApiOperation({ summary: 'Submit an account deletion request' })
  async createDeletionRequest(
    @CurrentTenant() tenantId: string,
    @Body('userName') userName: string,
    @Body('reason') reason: string,
  ) {
    return this.userManagementService.createDeletionRequest(tenantId || 'system', userName, reason);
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
  ) {
    await this.userManagementService.removeDeletionRequest(tenantId || 'system', id);
    return { success: true };
  }

  /**
   * Verifies and modifies user password.
   */
  @Post('change-password')
  @ApiBearerAuth()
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
