/**
 * @fileoverview Teleconsultation WebRTC & Active Session Controller
 * @module apps/clinic/modules/18-teleconsultation/teleconsultation.controller
 * @description
 * High-performance endpoints for real-time virtual consultations, live clinical vitals recording,
 * and in-call prescription drafting.
 *
 * @enterprise-standard NestJS OpenAPI / Enterprise REST Standard
 */

import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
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

  @Get('active')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'Retrieve active telehealth session details and patient chart' })
  async getActive() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getActiveSession(tenantId);
  }

  @Post()
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Initialize a secure virtual teleconsultation session' })
  async create(@Body() body: { appointmentId: string }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.createSession(tenantId, body.appointmentId);
  }

  @Post('vitals')
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Record vitals during active teleconsultation session' })
  async recordVitals(@Body() body: RecordVitalsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.recordVitals(tenantId, body);
  }

  @Post('prescriptions')
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Add medication line item to active consultation prescription' })
  async addPrescription(@Body() body: AddPrescriptionItemDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.addPrescriptionItem(tenantId, body);
  }

  @Post(':id/end')
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Conclude and finalize an active teleconsultation' })
  async endSession(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.endSession(tenantId, id);
  }
}
