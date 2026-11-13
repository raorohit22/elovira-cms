/**
 * @fileoverview Multi-Tenant Organization Controller
 * @module modules/tenancy/tenancy.controller
 * @description
 * RESTful API endpoints for creating, inspecting, and listing tenant organizations.
 */

import { Controller, Post, Get, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TenancyService } from './tenancy.service';
import { CreateTenantDto } from './dtos/create-tenant.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';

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
  async getTenant(@Param('id') id: string) {
    return this.tenancyService.getTenant(id);
  }

  /**
   * Lists all organizations in the platform (system administrative view).
   */
  @Get()
  @ApiBearerAuth()
  @RequirePermissions('tenancy:read')
  @ApiOperation({ summary: 'List all tenants' })
  async listTenants() {
    return this.tenancyService.listTenants();
  }
}
