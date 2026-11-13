/**
 * @fileoverview User Impersonation Controller
 * @module modules/iam/controllers/impersonation.controller
 */

import { Controller, Post, Body, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { ImpersonationService } from '../services/impersonation.service';
import { StartImpersonationDto, TerminateImpersonationDto } from '../dto/impersonation.dto';
import { RequirePermissions } from '../../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';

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
    @Req() req: { user?: { sub: string } },
    @Body() dto: StartImpersonationDto,
  ) {
    const adminUserId = req.user?.sub || 'usr_superadmin';
    return this.impersonationService.startImpersonation(tenantId, adminUserId, dto.targetUserId, dto.reason);
  }

  @Post('terminate')
  @RequirePermissions('iam:impersonate')
  @ApiOperation({ summary: 'Terminate active impersonation session immediately' })
  terminateImpersonation(@CurrentTenant() tenantId: string, @Body() dto: TerminateImpersonationDto) {
    return this.impersonationService.terminateImpersonation(tenantId, dto.impersonationSessionId);
  }
}
