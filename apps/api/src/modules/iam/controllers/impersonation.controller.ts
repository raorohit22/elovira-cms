/**
 * @fileoverview User Impersonation Controller
 * @module modules/iam/controllers/impersonation.controller
 */

import { Controller, Post, Body, ForbiddenException } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ImpersonationService } from '../services/impersonation.service';
import { StartImpersonationDto, TerminateImpersonationDto } from '../dto/impersonation.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../../common/types/auth.types';

@ApiTags('User Impersonation & Session Delegation')
@ApiBearerAuth()
@Controller('iam/impersonation')
export class ImpersonationController {
  constructor(private readonly impersonationService: ImpersonationService) {}

  @Post('start')
  @RequirePermissions('iam:impersonate')
  @ApiOperation({ summary: 'Initiate a short-lived impersonation session on behalf of user' })
  startImpersonation(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: StartImpersonationDto,
  ) {
    if (!user?.isSuperAdmin) {
      throw new ForbiddenException('Access denied: only platform SuperAdmin may initiate impersonation sessions');
    }
    return this.impersonationService.startImpersonation(tenantId, user.id, dto.targetUserId, dto.reason);
  }

  @Post('terminate')
  @RequirePermissions('iam:impersonate')
  @ApiOperation({ summary: 'Terminate active impersonation session immediately' })
  terminateImpersonation(
    @CurrentTenant() tenantId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: TerminateImpersonationDto,
  ) {
    if (!user?.isSuperAdmin) {
      throw new ForbiddenException('Access denied: only platform SuperAdmin may terminate impersonation sessions');
    }
    return this.impersonationService.terminateImpersonation(tenantId, dto.impersonationSessionId);
  }
}
