/**
 * @fileoverview Metadata and Custom Fields Controller
 * @module modules/metadata/custom-fields.controller
 * @description
 * RESTful endpoints allowing platform administrators to define and inspect dynamic custom
 * attributes for system entities, and validate custom payloads at runtime.
 */

import { Controller, Post, Get, Delete, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { CustomFieldsService } from './custom-fields.service';
import { DefineCustomFieldDto } from './dtos/define-custom-field.dto';
import { ValidateCustomFieldsDto } from './dtos/validate-custom-fields.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';

@ApiTags('Metadata & Custom Fields')
@Controller('metadata/custom-fields')
export class CustomFieldsController {
  constructor(private readonly customFieldsService: CustomFieldsService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('metadata:manage')
  @ApiOperation({ summary: 'Register or update a dynamic custom field on an entity type' })
  async defineField(
    @Body() dto: DefineCustomFieldDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.defineField(dto, tenantId || 'system');
  }

  @Get(':entityType')
  @ApiBearerAuth()
  @RequirePermissions('metadata:read')
  @ApiOperation({ summary: 'List all custom field definitions for an entity type' })
  async getFieldsForEntity(
    @Param('entityType') entityType: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.getFieldsForEntity(entityType, tenantId || 'system');
  }

  @Delete(':fieldId')
  @ApiBearerAuth()
  @RequirePermissions('metadata:manage')
  @ApiOperation({ summary: 'Delete a registered custom field definition' })
  async deleteField(
    @Param('fieldId') fieldId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.deleteField(fieldId, tenantId || 'system');
  }

  @Post('validate')
  @ApiBearerAuth()
  @RequirePermissions('metadata:read')
  @ApiOperation({ summary: 'Dry-run validate a payload of custom attributes against schema' })
  async validatePayload(
    @Body() dto: ValidateCustomFieldsDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.customFieldsService.validate(
      dto.entityType,
      dto.data,
      tenantId || 'system',
    );
  }
}
