/**
 * @fileoverview Multi-Tenant Organization Controller
 * @module modules/tenancy/tenancy.controller
 * @description
 * RESTful API endpoints for creating, inspecting, and listing tenant organizations.
 */

import { Controller, Post, Get, Param, Body, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TenancyService } from './tenancy.service';
import { CreateTenantDto } from './dtos/create-tenant.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Tenancy & Organizations')
@Controller('tenants')
export class TenancyController {
  constructor(private readonly tenancyService: TenancyService) {}

  /**
   * Provisions a new organization partition.
   */
  @Post()
  @ApiBearerAuth()
  @RequirePermissions('tenancy:create')
  @ApiOperation({ summary: 'Create a new isolated organization/tenant' })
  async createTenant(@Body() dto: CreateTenantDto) {
    return this.tenancyService.createTenant(dto);
  }

  /**
   * Retrieves organization details by identifier.
   */
  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('tenancy:read')
  @ApiOperation({ summary: 'Get details of a specific tenant' })
  async getTenant(@Param('id') id: string, @CurrentUser() user: AuthenticatedUser) {
    if (!user?.isSuperAdmin && id !== user?.tenantId) {
      throw new ForbiddenException('Access denied: cannot inspect tenants outside your membership');
    }
    return this.tenancyService.getTenant(id);
  }

  /**
   * Lists organizations visible to the authenticated user (all for SuperAdmin; active tenant otherwise).
   */
  @Get()
  @ApiBearerAuth()
  @RequirePermissions('tenancy:read')
  @ApiOperation({ summary: 'List authorized tenants' })
  async listTenants(@CurrentUser() user: AuthenticatedUser) {
    const all = await this.tenancyService.listTenants();
    if (user?.isSuperAdmin) {
      return all;
    }
    return all.filter((tenant) => tenant.id === user?.tenantId);
  }
}
