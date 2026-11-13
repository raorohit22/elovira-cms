/**
 * @fileoverview Field-Level Permissions Controller
 * @module modules/iam/controllers/field-permission.controller
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { FieldPermissionService } from '../services/field-permission.service';
import { SetFieldPermissionDto, FilterPayloadDto } from '../dto/field-permission.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Field-Level Permissions (PermLevels)')
@ApiBearerAuth()
@Controller('iam/field-permissions')
export class FieldPermissionController {
  constructor(private readonly fieldPermService: FieldPermissionService) {}

  @Post()
  @RequirePermissions('iam:manage')
  @ApiOperation({ summary: 'Configure field-level PermLevel (0-9) and role grant' })
  setRule(@CurrentTenant() tenantId: string, @Body() dto: SetFieldPermissionDto) {
    return this.fieldPermService.setRule(
      tenantId,
      dto.roleId,
      dto.entityType,
      dto.fieldName,
      dto.permLevel,
      dto.allowRead,
      dto.allowWrite,
    );
  }

  @Post('filter')
  @RequirePermissions('iam:read')
  @ApiOperation({ summary: 'Filter and mask payload according to caller role perm levels' })
  filterRead(@CurrentTenant() tenantId: string, @Body() dto: FilterPayloadDto) {
    return this.fieldPermService.filterReadPayload(
      tenantId,
      dto.roleIds,
      dto.entityType,
      dto.payload,
    );
  }

  @Get(':entityType')
  @RequirePermissions('iam:read')
  @ApiOperation({ summary: 'List all field-level rules for an entity type' })
  listRules(@CurrentTenant() tenantId: string, @Param('entityType') entityType: string) {
    return this.fieldPermService.listRules(tenantId, entityType);
  }
}
