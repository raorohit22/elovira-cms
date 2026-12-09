/**
 * @fileoverview Doctor Portal Operations & Clinical Workstation Controller (Module 29)
 * @module apps/clinic/modules/29-doctor-portal/doctor-portal.controller
 * @description
 * High-performance endpoints for doctor workstation operations:
 * - Real-time doctor dashboard KPIs, upcoming patient card, and telemetry
 * - Appointment roster, status updates, and request triage
 * - Electronic prescriptions authored by practitioner
 * - Weekly availability schedule management
 * - Patient reviews, ratings, and doctor reply workflows
 * - Doctor leave management
 *
 * @enterprise-standard NestJS OpenAPI / Enterprise REST Standard
 */

import { Controller, Get, Post, Put, Body, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth, ApiResponse } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { DoctorPortalService } from './doctor-portal.service';

@ApiTags('Clinic: 29. Doctor Portal & Clinical Workstation')
@ApiBearerAuth()
@Controller(['clinic/doctor-portal', 'doctor-portal'])
export class DoctorPortalController {
  constructor(private readonly doctorService: DoctorPortalService) {}

  @Get('dashboard')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get unified doctor dashboard KPIs, upcoming patient, and volume trends' })
  async getDashboard(@Query('doctorId') doctorId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getDashboard(tenantId, doctorId);
  }

  @Get('appointments')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get doctor appointment roster with filtering' })
  async getAppointments(
    @Query('doctorId') doctorId?: string,
    @Query('status') status?: string,
    @Query('search') search?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getAppointments(tenantId, doctorId, status, search);
  }

  @Post('appointments/:id/status')
  @RequirePermissions('clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Update clinical appointment status (Checked In, Checked Out, Cancelled)' })
  async updateStatus(
    @Param('id') appointmentId: string,
    @Body() body: { status: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.updateAppointmentStatus(tenantId, appointmentId, body.status);
  }

  @Get('prescriptions')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get electronic prescriptions authored by doctor' })
  async getPrescriptions(
    @Query('doctorId') doctorId?: string,
    @Query('search') search?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getPrescriptions(tenantId, doctorId, search);
  }

  @Get('schedule')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get doctor weekly consultation availability schedule' })
  async getSchedule(@Query('doctorId') doctorId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getSchedule(tenantId, doctorId);
  }

  @Put('schedule')
  @RequirePermissions('clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Save doctor weekly consultation availability schedule' })
  async saveSchedule(
    @Query('doctorId') doctorId: string | undefined,
    @Body() body: { clinic?: string; slotDuration?: string; days: Array<{ day: string; enabled: boolean; startTime: string; endTime: string }> },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.saveSchedule(tenantId, doctorId, body);
  }

  @Get('requests')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get pending appointment requests awaiting triage' })
  async getRequests(@Query('doctorId') doctorId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getRequests(tenantId, doctorId);
  }

  @Post('requests/:id/triage')
  @RequirePermissions('clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Accept or decline an appointment request' })
  async triageRequest(
    @Param('id') appointmentId: string,
    @Body() body: { action: 'ACCEPT' | 'DECLINE' },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.triageRequest(tenantId, appointmentId, body.action);
  }

  @Get('reviews')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get verified patient reviews and aggregate ratings' })
  async getReviews(@Query('doctorId') doctorId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getReviews(tenantId, doctorId);
  }

  @Post('reviews/:id/reply')
  @RequirePermissions('clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Record practitioner reply to a patient review' })
  async replyToReview(
    @Param('id') reviewId: string,
    @Body() body: { reply: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.replyToReview(tenantId, reviewId, body.reply);
  }

  @Get('leaves')
  @RequirePermissions('clinic:doctor-portal:read')
  @ApiOperation({ summary: 'Get doctor leave balances and history' })
  async getLeaves(@Query('doctorId') doctorId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.getLeaves(tenantId, doctorId);
  }

  @Post('leaves')
  @RequirePermissions('clinic:doctor-portal:write')
  @ApiOperation({ summary: 'Apply for practitioner leave' })
  async applyLeave(
    @Body() body: { leaveType: string; from: string; to: string; days?: number; reason: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.doctorService.applyLeave(tenantId, body);
  }
}
