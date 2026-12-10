/**
 * @fileoverview Patient Portal Management & Telehealth API Controller
 * @module apps/clinic/modules/18-teleconsultation/patient-portal.controller
 * @description
 * High-performance endpoints for patient health tracking:
 * - Real-time patient health dashboard metrics (appointments, vitals, active medications)
 * - Longitudinal biometric trend chart data (7-day heart rate & blood pressure)
 * - Self-service patient vitals logging and appointment bookings
 *
 * @enterprise-standard NestJS OpenAPI / Enterprise REST Standard
 */

import { Controller, Get, Post, Body, Query, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { RecordPaymentDto } from '../../dtos/clinic.dtos';
import {
  TeleconsultationService,
  RecordVitalsDto,
} from './teleconsultation.service';

@ApiTags('Clinic: Patient Portal & Telemedicine')
@ApiBearerAuth()
@Controller(['clinic/patient-portal', 'patient-portal'])
export class PatientPortalController {
  constructor(private readonly teleService: TeleconsultationService) {}

  @Get('dashboard')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get unified patient dashboard KPIs, vitals, doctors, and prescriptions' })
  async getDashboard(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getPatientDashboard(tenantId, patientId);
  }

  @Get('vitals-dashboard')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get longitudinal vitals dashboard biometrics and 7-day trend series' })
  async getVitalsDashboard(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getVitalsDashboard(tenantId, patientId);
  }

  @Post('vitals')
  @RequirePermissions('clinic:portal:write')
  @ApiOperation({ summary: 'Record new daily patient biometrics observation' })
  async recordVitals(@Body() body: RecordVitalsDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.recordVitals(tenantId, body);
  }

  @Get('appointments')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get patient appointment roster with status, doctor, and consultation mode' })
  async getAppointments(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getPatientAppointments(tenantId, patientId);
  }

  @Post('appointments')
  @RequirePermissions('clinic:portal:write')
  @ApiOperation({ summary: 'Book new appointment through patient portal' })
  async createAppointment(
    @Body()
    body: {
      patientId?: string;
      practitionerId: string;
      appointmentType: string;
      startTime: string;
      durationMinutes?: number;
      reason?: string;
    },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.createPatientAppointment(tenantId, body);
  }

  @Get('health-reports')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get diagnostic health reports, monthly testing volume series, and status counts' })
  async getHealthReports(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getHealthReports(tenantId, patientId);
  }

  @Get('invoices')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get patient billing invoices and itemized ledgers' })
  async getInvoices(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getPatientInvoices(tenantId, patientId);
  }

  @Post('invoices/:id/pay')
  @RequirePermissions('clinic:portal:write')
  @ApiOperation({ summary: 'Pay own patient invoice via self-service portal' })
  async payInvoice(@Param('id') invoiceId: string, @Body() body: RecordPaymentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.payPatientInvoice(tenantId, invoiceId, body);
  }

  @Get('prescriptions')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get active medication courses and digital prescriptions' })
  async getPrescriptions(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getPatientPrescriptions(tenantId, patientId);
  }

  @Get('doctors')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get medical doctors and specialists directory with consultation fees' })
  async getDoctors() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.getDoctorsDirectory(tenantId);
  }
}
