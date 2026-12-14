/**
 * @fileoverview Public Rate-Limited Queue Kiosk & Non-PHI Waiting Room Display Controller
 * @module apps/clinic/modules/queue/public-queue.controller
 */

import { Body, Controller, Get, NotFoundException, Param, Post, Query } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { Throttle } from '@nestjs/throttler';
import { Public } from '../../../../common/decorators/public.decorator';
import { RequestContext } from '../../../../common/context/request-context';
import { QueueService } from './queue.service';
import { PublicQueueRepository } from './public-queue.repository';

@ApiTags('Clinic: 05b. Public Queue Kiosk & TV Display')
@Controller(['public/queue', 'clinic/public/queue'])
export class PublicQueueController {
  constructor(
    private readonly queueService: QueueService,
    private readonly publicQueueRepo: PublicQueueRepository,
  ) {}

  @Public()
  @Get('branches')
  @ApiOperation({ summary: 'List active clinic branches for kiosk and lobby screen setup' })
  async listBranches(@Query('tenantId') tenantIdParam?: string) {
    const tenantId = await this.publicQueueRepo.assertTenantActive(
      tenantIdParam || RequestContext.getTenantId() || 'system',
    );
    return this.publicQueueRepo.listPublicBranches(tenantId);
  }

  @Public()
  @Post('check-in')
  @Throttle({ default: { limit: 15, ttl: 60000 } })
  @ApiOperation({ summary: 'Unauthenticated self-service kiosk check-in returning non-PHI queue ticket' })
  async selfCheckIn(
    @Body()
    body: {
      tenantId?: string;
      branchId?: string;
      mrnOrPhone: string;
      practitionerId?: string;
      priority?: 'NORMAL' | 'URGENT' | 'EMERGENCY';
    },
  ) {
    const tenantId = await this.publicQueueRepo.assertTenantActive(
      body.tenantId || RequestContext.getTenantId() || 'system',
    );
    const resolved = await this.publicQueueRepo.findPatientAndContextForKiosk(tenantId, body.mrnOrPhone || '');
    if (!resolved) {
      throw new NotFoundException('No registered patient matched that MRN or phone number');
    }

    const entry = await this.queueService.checkInToQueue(tenantId, {
      patientId: resolved.patientId,
      practitionerId: body.practitionerId || resolved.practitionerId,
      appointmentId: resolved.appointmentId,
      branchId: body.branchId,
      priority: body.priority || 'NORMAL',
      roomNumber: 'Main Reception',
    });

    const board = await this.publicQueueRepo.getPublicDisplayBoard(tenantId, entry.branchId);

    // Strip patientId/phone from public kiosk receipt to preserve HIPAA/privacy.
    return {
      id: entry.id,
      tokenNumber: entry.tokenNumber,
      branchId: entry.branchId,
      roomNumber: entry.roomNumber,
      status: entry.status,
      checkInTime: entry.checkInTime,
      estimatedWaitMinutes: board.stats.averageWaitMinutes,
    };
  }

  @Public()
  @Get('display/:branchId')
  @ApiOperation({ summary: 'Public non-PHI waiting room display feed for lobby TV monitors' })
  async getPublicDisplay(
    @Param('branchId') branchId: string,
    @Query('tenantId') tenantIdParam?: string,
  ) {
    const tenantId = await this.publicQueueRepo.assertTenantActive(
      tenantIdParam || RequestContext.getTenantId() || 'system',
    );
    return this.publicQueueRepo.getPublicDisplayBoard(tenantId, branchId || 'all');
  }
}
