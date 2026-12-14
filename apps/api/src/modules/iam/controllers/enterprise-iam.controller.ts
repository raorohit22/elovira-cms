/**
 * @fileoverview Enterprise Dynamic IAM, Inheritance, Overrides, Delegations & Access Simulator Controller
 * @module modules/iam/controllers/enterprise-iam.controller
 */

import { Body, Controller, Delete, Get, Param, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../common/context/request-context';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import {
  RequireAnyPermission,
  SelfService,
} from '../../../common/decorators/require-permissions.decorator';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import { CANONICAL_PERMISSION_CATALOG } from '../constants/permission-catalog';
import {
  CloneRoleDto,
  ConfigureRoleInheritanceDto,
  CreateDelegationDto,
  CreatePermissionOverrideDto,
  SetUserAssignmentsDto,
  SimulateAccessDto,
  ToggleRoleStatusDto,
  UpdateRoleScopesDto,
  UpsertAbacPolicyDto,
  UpsertRelationshipDto,
} from '../dtos/enterprise-iam.dto';
import { AccessGovernanceService } from '../services/access-governance.service';
import { AuthorizationEngineService } from '../services/authorization-engine.service';
import { DynamicRoleService } from '../services/dynamic-role.service';

@ApiTags('IAM: Dynamic Roles, Inheritance, Governance & Simulator')
@ApiBearerAuth()
@Controller('iam')
export class EnterpriseIamController {
  constructor(
    private readonly authzEngine: AuthorizationEngineService,
    private readonly dynamicRoles: DynamicRoleService,
    private readonly governance: AccessGovernanceService,
  ) {}

  @Get('me/effective-access')
  @SelfService()
  @ApiOperation({ summary: 'Get authenticated user resolved permissions, landing route, branches, and delegations' })
  getMyEffectiveAccess(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
    @Query('branchId') branchId?: string,
  ) {
    return this.authzEngine.resolveEffectiveProfile(
      user.id,
      tenantId || user.tenantId || 'system',
      branchId || RequestContext.getBranchId(),
    );
  }

  @Get('catalog')
  @RequireAnyPermission('iam:roles:read', 'iam.role.read', 'iam:read', 'iam.permission.read')
  @ApiOperation({ summary: 'Get structured domain/module/resource permission catalog' })
  getPermissionCatalog() {
    return CANONICAL_PERMISSION_CATALOG;
  }

  @Get('roles/extended')
  @RequireAnyPermission('iam:roles:read', 'iam.role.read')
  @ApiOperation({ summary: 'List dynamic roles with inheritance, active status, landing route, and usage counts' })
  listExtendedRoles(@CurrentTenant() tenantId: string, @CurrentUser() actor: AuthenticatedUser) {
    return this.dynamicRoles.listExtendedRoles(tenantId || 'system', Boolean(actor?.isSuperAdmin));
  }

  @Get('roles/compare')
  @RequireAnyPermission('iam:roles:read', 'iam.role.read')
  @ApiOperation({ summary: 'Compare effective permissions between two roles side by side' })
  compareRoles(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Query('roleA') roleA: string,
    @Query('roleB') roleB: string,
  ) {
    return this.dynamicRoles.compareRoles(tenantId || 'system', roleA, roleB, Boolean(actor?.isSuperAdmin));
  }

  @Post('roles/:id/clone')
  @RequireAnyPermission('iam:roles:create', 'iam.role.create')
  @ApiOperation({ summary: 'Duplicate an existing role and optionally its inheritance links' })
  cloneRole(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: CloneRoleDto,
  ) {
    return this.dynamicRoles.cloneRole(tenantId || 'system', id, dto, actor);
  }

  @Patch('roles/:id/status')
  @RequireAnyPermission('iam:roles:write', 'iam.role.write', 'iam:roles:create')
  @ApiOperation({ summary: 'Activate or deactivate a custom dynamic role' })
  toggleRoleStatus(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: ToggleRoleStatusDto,
  ) {
    return this.dynamicRoles.setRoleActiveStatus(tenantId || 'system', id, dto.isActive, actor);
  }

  @Put('roles/:id/inheritance')
  @RequireAnyPermission('iam:roles:write', 'iam.role.write', 'iam:roles:create')
  @ApiOperation({ summary: 'Configure DAG parent inheritance and selective inherited permission subsets' })
  configureInheritance(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: ConfigureRoleInheritanceDto,
  ) {
    return this.dynamicRoles.configureRoleInheritance(tenantId || 'system', id, dto.parents, actor);
  }

  @Put('roles/:id/scopes')
  @RequireAnyPermission('iam:roles:write', 'iam.role.write', 'iam:roles:create')
  @ApiOperation({ summary: 'Configure per-permission data scopes on a role' })
  updateRoleScopes(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: UpdateRoleScopesDto,
  ) {
    return this.dynamicRoles.updatePermissionScopes(tenantId || 'system', id, dto.scopes, actor);
  }

  @Get('users/:userId/assignments')
  @RequireAnyPermission('users:read', 'iam.user.read', 'iam.role.assign')
  @ApiOperation({ summary: 'List context-scoped role assignments for a user (branch, department, validity dates)' })
  getUserAssignments(@CurrentTenant() tenantId: string, @Param('userId') userId: string) {
    return this.governance.getUserAssignments(tenantId || 'system', userId);
  }

  @Put('users/:userId/assignments')
  @RequireAnyPermission('users:write', 'iam.user.write', 'iam.role.assign', 'iam:users:assign-role')
  @ApiOperation({ summary: 'Set multiple context-scoped role assignments with optional branch, department, and expiry' })
  setUserAssignments(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('userId') userId: string,
    @Body() dto: SetUserAssignmentsDto,
  ) {
    return this.governance.setUserAssignments(tenantId || 'system', userId, dto.assignments, actor);
  }

  @Get('overrides')
  @RequireAnyPermission('iam:read', 'iam.permission.read', 'iam:roles:read')
  @ApiOperation({ summary: 'List explicit user permission ALLOW/DENY overrides' })
  listOverrides(@CurrentTenant() tenantId: string, @Query('userId') userId?: string) {
    return this.governance.listOverrides(tenantId || 'system', userId);
  }

  @Post('overrides')
  @RequireAnyPermission('iam:manage', 'iam.permission.manage', 'iam:roles:write')
  @ApiOperation({ summary: 'Create an explicit ALLOW or DENY permission override for a user' })
  createOverride(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: CreatePermissionOverrideDto,
  ) {
    return this.governance.createOverride(tenantId || 'system', dto, actor);
  }

  @Delete('overrides/:id')
  @RequireAnyPermission('iam:manage', 'iam.permission.manage', 'iam:roles:write')
  @ApiOperation({ summary: 'Delete an explicit user permission override' })
  deleteOverride(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.governance.deleteOverride(tenantId || 'system', id, actor);
  }

  @Get('delegations')
  @RequireAnyPermission('iam:read', 'iam.delegation.read', 'iam.self.read')
  @ApiOperation({ summary: 'List permission delegations in organization' })
  listDelegations(@CurrentTenant() tenantId: string, @Query('userId') userId?: string) {
    return this.governance.listDelegations(tenantId || 'system', userId);
  }

  @Post('delegations')
  @RequireAnyPermission('iam:manage', 'iam.delegation.create', 'clinic:doctor-portal:write', 'clinic:appointments:write')
  @ApiOperation({ summary: 'Delegate subset of caller effective permissions to another user with expiration' })
  createDelegation(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: CreateDelegationDto,
  ) {
    return this.governance.createDelegation(tenantId || 'system', dto, actor);
  }

  @Post('delegations/:id/revoke')
  @RequireAnyPermission('iam:manage', 'iam.delegation.revoke', 'clinic:doctor-portal:write', 'clinic:appointments:write')
  @ApiOperation({ summary: 'Revoke an active permission delegation immediately' })
  revokeDelegation(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.governance.revokeDelegation(tenantId || 'system', id, actor);
  }

  @Get('relationships')
  @RequireAnyPermission('iam:read', 'iam.permission.read', 'iam:roles:read')
  @ApiOperation({ summary: 'List ReBAC subject-to-resource relationships' })
  listRelationships(@CurrentTenant() tenantId: string) {
    return this.governance.listRelationships(tenantId || 'system');
  }

  @Post('relationships')
  @RequireAnyPermission('iam:manage', 'iam.permission.manage', 'iam:roles:write')
  @ApiOperation({ summary: 'Create or update a ReBAC clinical/organizational relationship tuple' })
  upsertRelationship(
    @CurrentTenant() tenantId: string,
    @CurrentUser() actor: AuthenticatedUser,
    @Body() dto: UpsertRelationshipDto,
  ) {
    return this.governance.upsertRelationship(tenantId || 'system', dto, actor);
  }

  @Delete('relationships/:id')
  @RequireAnyPermission('iam:manage', 'iam.permission.manage', 'iam:roles:write')
  deleteRelationship(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.governance.deleteRelationship(tenantId || 'system', id);
  }

  @Get('policies')
  @RequireAnyPermission('iam:read', 'iam.policy.read', 'iam:roles:read')
  listPolicies(@CurrentTenant() tenantId: string) {
    return this.governance.listAbacPolicies(tenantId || 'system');
  }

  @Post('policies')
  @RequireAnyPermission('iam:manage', 'iam.policy.manage', 'iam:roles:write')
  upsertPolicy(@CurrentTenant() tenantId: string, @Body() dto: UpsertAbacPolicyDto) {
    return this.governance.upsertAbacPolicy(tenantId || 'system', dto);
  }

  @Delete('policies/:id')
  @RequireAnyPermission('iam:manage', 'iam.policy.manage', 'iam:roles:write')
  deletePolicy(@CurrentTenant() tenantId: string, @Param('id') id: string) {
    return this.governance.deleteAbacPolicy(tenantId || 'system', id);
  }

  @Post('simulator/evaluate')
  @RequireAnyPermission('iam.simulator.execute', 'iam:roles:read', 'iam:manage')
  @ApiOperation({ summary: 'Simulate full RBAC + Inheritance + Overrides + ABAC + ReBAC + Break-Glass decision' })
  simulate(@CurrentTenant() tenantId: string, @Body() dto: SimulateAccessDto) {
    return this.authzEngine.evaluateAccess(tenantId || 'system', dto);
  }

  @Get('audit-logs')
  @RequireAnyPermission('audit:read', 'iam.audit.read', 'iam:roles:read')
  @ApiOperation({ summary: 'List IAM authorization decisions, delegations, and override history' })
  listAuditLogs(@CurrentTenant() tenantId: string, @Query('limit') limit?: string) {
    return this.governance.listAuditLogs(tenantId || 'system', limit ? parseInt(limit, 10) : 100);
  }
}
