/**
 * @fileoverview Fast Lock REST Controller (`/iam/fast-lock/*`)
 * @module modules/iam/controllers/fast-lock.controller
 */

import { Body, Controller, Get, HttpCode, HttpStatus, Patch, Post, Put, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { AllowWhenLocked } from '../../../common/decorators/allow-when-locked.decorator';
import { CurrentTenant } from '../../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../../common/decorators/current-user.decorator';
import { RequireAnyPermission, SelfService } from '../../../common/decorators/require-permissions.decorator';
import { AuthenticatedUser } from '../../../common/types/auth.types';
import {
  ChangeFastLockPinDto,
  DisableFastLockDto,
  LockSessionDto,
  RecoverFastLockDto,
  SetupFastLockDto,
  UpdateFastLockPolicyDto,
  UpdateFastLockPreferencesDto,
  VerifyFastLockPinDto,
} from '../dtos/fast-lock.dto';
import { FastLockService } from '../services/fast-lock.service';

@ApiTags('IAM: Fast Lock & Quick Session Unlock')
@ApiBearerAuth()
@Controller('iam/fast-lock')
export class FastLockController {
  constructor(private readonly fastLockService: FastLockService) {}

  @Get('status')
  @SelfService()
  @AllowWhenLocked()
  @ApiOperation({ summary: 'Inspect Fast Lock configuration, org policy limits, and current session lock state' })
  getStatus(@CurrentUser() user: AuthenticatedUser) {
    return this.fastLockService.getStatus(user);
  }

  @Post('lock')
  @SelfService()
  @AllowWhenLocked()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Lock the current authenticated session without terminating it' })
  lock(@CurrentUser() user: AuthenticatedUser, @Body() dto: LockSessionDto) {
    return this.fastLockService.lockSession(user, dto);
  }

  @Post('verify')
  @SelfService()
  @AllowWhenLocked()
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Verify 6-digit PIN and unlock the current session' })
  verify(@CurrentUser() user: AuthenticatedUser, @Body() dto: VerifyFastLockPinDto) {
    return this.fastLockService.verifyAndUnlock(user, dto);
  }

  @Post('recovery')
  @SelfService()
  @AllowWhenLocked()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Recover and unlock a locked session using primary account password' })
  recovery(@CurrentUser() user: AuthenticatedUser, @Body() dto: RecoverFastLockDto) {
    return this.fastLockService.recoverWithPassword(user, dto);
  }

  @Post('setup')
  @SelfService()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Create or enable 6-digit Fast Lock PIN after password verification' })
  setup(@CurrentUser() user: AuthenticatedUser, @Body() dto: SetupFastLockDto) {
    return this.fastLockService.setupPin(user, dto);
  }

  @Post('change-pin')
  @SelfService()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Change active 6-digit Fast Lock PIN while preventing PIN reuse' })
  changePin(@CurrentUser() user: AuthenticatedUser, @Body() dto: ChangeFastLockPinDto) {
    return this.fastLockService.changePin(user, dto);
  }

  @Post('disable')
  @SelfService()
  @Throttle({ default: { limit: 10, ttl: 60000 } })
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Disable Fast Lock PIN after primary password confirmation' })
  disable(@CurrentUser() user: AuthenticatedUser, @Body() dto: DisableFastLockDto) {
    return this.fastLockService.disablePin(user, dto);
  }

  @Patch('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Update personal Fast Lock inactivity timeout and tab-visibility lock settings' })
  updatePreferences(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateFastLockPreferencesDto,
  ) {
    return this.fastLockService.updatePreferences(user, dto);
  }

  @Get('policy')
  @SelfService()
  @ApiOperation({ summary: 'Get organization-wide Fast Lock security policy' })
  getPolicy(@CurrentTenant() tenantId: string, @CurrentUser() user: AuthenticatedUser) {
    return this.fastLockService.getPolicy(tenantId || user.tenantId || 'system');
  }

  @Put('policy')
  @RequireAnyPermission('settings:write', 'iam:roles:write', 'iam.role.update', 'iam:write')
  @ApiOperation({ summary: 'Update organization-wide Fast Lock security policy' })
  updatePolicy(@CurrentUser() user: AuthenticatedUser, @Body() dto: UpdateFastLockPolicyDto) {
    return this.fastLockService.updatePolicy(user, dto);
  }

  @Get('audit')
  @SelfService()
  @ApiOperation({ summary: 'List recent Fast Lock security events' })
  getAudit(@CurrentUser() user: AuthenticatedUser, @Query('limit') limit?: string) {
    const parsed = limit ? Math.min(100, Math.max(1, parseInt(limit, 10) || 25)) : 25;
    return this.fastLockService.listAuditHistory(user, parsed);
  }
}
