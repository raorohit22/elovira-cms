/**
 * @fileoverview Contextual User Match Permissions Controller
 * @module modules/iam/controllers/user-permission.controller
 */

import { Controller, Post, Get, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { UserPermissionService } from '../services/user-permission.service';
import { SetUserPermissionDto, EvaluateUserPermissionDto } from '../dto/user-permission.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

@ApiTags('Contextual User Match Permissions')
@ApiBearerAuth()
@Controller('iam/user-permissions')
export class UserPermissionController {
  constructor(private readonly userPermService: UserPermissionService) {}

  @Post()
  @RequirePermissions('iam:manage')
  @ApiOperation({ summary: 'Set dynamic dimension restrictions (Department, Territory, etc.) on user' })
  setPermission(@CurrentTenant() tenantId: string, @Body() dto: SetUserPermissionDto) {
    return this.userPermService.setPermission(
      tenantId,
      dto.userId,
      dto.dimension,
      dto.allowedValues,
      dto.isStrict,
    );
  }

  @Post('evaluate')
  @RequirePermissions('iam:read')
  @ApiOperation({ summary: 'Evaluate if user is authorized to access a given dimension value' })
  evaluateAccess(@CurrentTenant() tenantId: string, @Body() dto: EvaluateUserPermissionDto) {
    return this.userPermService.evaluateAccess(tenantId, dto.userId, dto.dimension, dto.targetValue);
  }

  @Get(':userId')
  @RequirePermissions('iam:read')
  @ApiOperation({ summary: 'List all contextual restrictions applied to user' })
  getUserPermissions(@CurrentTenant() tenantId: string, @Param('userId') userId: string) {
    return this.userPermService.getUserPermissions(tenantId, userId);
  }
}
