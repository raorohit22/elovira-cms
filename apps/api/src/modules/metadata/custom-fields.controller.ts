/**
 * @fileoverview Metadata and Custom Fields Controller
 * @module modules/metadata/custom-fields.controller
 */

import { Controller, Post, Get, Patch, Put, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CustomFieldsService } from './custom-fields.service';
import { DefineCustomFieldDto } from './dtos/define-custom-field.dto';
import { ValidateCustomFieldsDto } from './dtos/validate-custom-fields.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Metadata & Custom Fields')
@ApiBearerAuth()
@Controller('metadata/custom-fields')
export class CustomFieldsController {
  constructor(private readonly customFieldsService: CustomFieldsService) {}

  @Post()
  @RequirePermissions('metadata:manage')
  @ApiOperation({ summary: 'Register or update a dynamic custom field on an entity type' })
  async defineField(
    @Body() dto: DefineCustomFieldDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.defineField(dto, tenantId || 'system');
  }

  @Get()
  @RequirePermissions('metadata:read')
  @ApiOperation({ summary: 'List all custom field definitions for caller tenant' })
  async listAll(@CurrentTenant() tenantId: string) {
    return this.customFieldsService.listAllFields(tenantId || 'system');
  }

  @Get('values/:entityType/:entityId')
  @RequirePermissions('metadata:read')
  @ApiOperation({ summary: 'Fetch custom attribute values for an entity record' })
  async getValues(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.getEntityValues(entityType, entityId, tenantId || 'system');
  }

  @Put('values/:entityType/:entityId')
  @RequirePermissions('metadata:manage')
  @ApiOperation({ summary: 'Validate and persist custom attributes for an entity record' })
  async saveValues(
    @Param('entityType') entityType: string,
    @Param('entityId') entityId: string,
    @Body() data: Record<string, unknown>,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.saveEntityValues(entityType, entityId, data, tenantId || 'system');
  }

  @Get(':entityType')
  @RequirePermissions('metadata:read')
  @ApiOperation({ summary: 'List all custom field definitions for an entity type' })
  async getFieldsForEntity(
    @Param('entityType') entityType: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.getFieldsForEntity(entityType, tenantId || 'system');
  }

  @Patch(':fieldId')
  @RequirePermissions('metadata:manage')
  @ApiOperation({ summary: 'Update properties of an existing custom field definition' })
  async updateField(
    @Param('fieldId') fieldId: string,
    @Body() patch: Partial<DefineCustomFieldDto> & { status?: string },
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.updateFieldById(fieldId, patch, tenantId || 'system');
  }

  @Delete(':fieldId')
  @RequirePermissions('metadata:manage')
  @ApiOperation({ summary: 'Delete a registered custom field definition' })
  async deleteField(
    @Param('fieldId') fieldId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.deleteField(fieldId, tenantId || 'system');
  }

  @Post('validate')
  @RequirePermissions('metadata:read')
  @ApiOperation({ summary: 'Dry-run validate a payload of custom attributes against schema' })
  async validatePayload(
    @Body() dto: ValidateCustomFieldsDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.validate(dto.entityType, dto.data, tenantId || 'system');
  }
}
