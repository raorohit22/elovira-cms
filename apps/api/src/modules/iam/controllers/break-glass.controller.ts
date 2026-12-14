/**
 * @fileoverview CMS Healthcare Break-Glass Emergency Access Controller
 * @module modules/iam/controllers/break-glass.controller
 */

import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { BreakGlassService } from '../services/break-glass.service';
import { ActivateBreakGlassDto, ReviewBreakGlassDto } from '../dtos/enterprise-iam.dto';
import {
  RequireAnyPermission,
} from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../../common/types/auth.types';

@ApiTags('IAM: Healthcare Break-Glass Protocol')
@ApiBearerAuth()
@Controller('iam/break-glass')
export class BreakGlassController {
  constructor(private readonly breakGlassService: BreakGlassService) {}

  @Post('activate')
  @RequireAnyPermission('clinical.break_glass.activate', 'clinic:encounters:write', 'clinic:vitals:write')
  @ApiOperation({ summary: 'Activate audited time-limited emergency access to a restricted patient record' })
  activate(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: ActivateBreakGlassDto,
  ) {
    return this.breakGlassService.activateEmergencyAccess(tenantId || 'system', user, dto);
  }

  @Get()
  @RequireAnyPermission('clinical.break_glass.review', 'audit:read', 'iam.audit.read', 'iam:read')
  @ApiOperation({ summary: 'List emergency Break-Glass sessions for compliance auditing' })
  list(@CurrentTenant() tenantId: string, @Query('activeOnly') activeOnly?: string) {
    return this.breakGlassService.listSessions(tenantId || 'system', activeOnly === 'true');
  }

  @Post(':id/revoke')
  @RequireAnyPermission('clinical.break_glass.review', 'iam.permission.manage', 'iam:manage')
  @ApiOperation({ summary: 'Immediately terminate an active Break-Glass emergency session' })
  revoke(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
  ) {
    return this.breakGlassService.revokeSession(tenantId || 'system', id, user);
  }

  @Post(':id/review')
  @RequireAnyPermission('clinical.break_glass.review', 'iam.permission.manage', 'audit:read')
  @ApiOperation({ summary: 'Record compliance review adjudication for a Break-Glass session' })
  review(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Param('id') id: string,
    @Body() dto: ReviewBreakGlassDto,
  ) {
    return this.breakGlassService.reviewSession(
      tenantId || 'system',
      id,
      dto.reviewStatus,
      dto.reviewNotes || '',
      user,
    );
  }
}
