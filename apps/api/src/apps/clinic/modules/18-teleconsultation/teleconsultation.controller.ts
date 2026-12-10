/**
 * @fileoverview Teleconsultation WebRTC & Active Session Controller
 * @module apps/clinic/modules/18-teleconsultation/teleconsultation.controller
 * @description
 * High-performance endpoints for real-time virtual consultations, live clinical vitals recording,
 * and in-call prescription drafting.
 *
 * @enterprise-standard NestJS OpenAPI / Enterprise REST Standard
 */

import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import {
  RequireAnyPermission,
  RequirePermissions,
} from '../../../../common/decorators/require-permissions.decorator';
import {
  TeleconsultationService,
  RecordVitalsDto,
  AddPrescriptionItemDto,
} from './teleconsultation.service';

@ApiTags('Clinic: 18. Teleconsultation')
@ApiBearerAuth()
@Controller(['clinic/teleconsultations', 'teleconsultations'])
export class TeleconsultationController {
  constructor(private readonly teleService: TeleconsultationService) {}

  @Get()
  @RequireAnyPermission('clinic:telehealth:read', 'clinic:doctor-portal:read')
  @ApiOperation({ summary: 'List scheduled and active teleconsultation sessions' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.listSessions(tenantId);
  }

  @Get('active')
  @RequireAnyPermission('clinic:telehealth:read', 'clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Retrieve active telehealth session details and patient chart' })
  async getActive() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getActiveSession(tenantId);
  }

  @Post()
  @RequireAnyPermission('clinic:telehealth:write', 'clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Initialize a secure virtual teleconsultation session' })
  async create(@Body() body: { appointmentId: string }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.createSession(tenantId, body.appointmentId);
  }

  @Post('vitals')
  @RequireAnyPermission('clinic:vitals:write', 'clinic:telehealth:write')
  @ApiOperation({ summary: 'Record vitals during active teleconsultation session' })
  async recordVitals(@Body() body: RecordVitalsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.recordVitals(tenantId, body);
  }

  @Post('prescriptions')
  @RequirePermissions('clinic:prescriptions:write')
  @ApiOperation({ summary: 'Add medication line item to active consultation prescription' })
  async addPrescription(@Body() body: AddPrescriptionItemDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.addPrescriptionItem(tenantId, body);
  }

  @Post(':roomId/signal')
  @RequireAnyPermission('clinic:telehealth:write', 'clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Persist and relay WebRTC SDP offer/answer or ICE candidate' })
  async postSignal(
    @Param('roomId') roomId: string,
    @Body() body: { signalType: 'offer' | 'answer' | 'ice-candidate' | 'peer-joined' | 'peer-left'; payload: Record<string, unknown> },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const userId = RequestContext.getUserId() || 'system';
    return this.teleService.postSignal(tenantId, roomId, userId, body.signalType, body.payload || {});
  }

  @Get(':roomId/signal')
  @RequireAnyPermission('clinic:telehealth:read', 'clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Poll WebRTC SDP/ICE signaling messages for a consultation room' })
  async getSignals(@Param('roomId') roomId: string, @Query('after') after?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getSignals(tenantId, roomId, after);
  }

  @Post(':id/end')
  @RequireAnyPermission('clinic:telehealth:write', 'clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Conclude and finalize an active teleconsultation' })
  async endSession(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.endSession(tenantId, id);
  }
}
