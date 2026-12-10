/**
 * @fileoverview Specialty Clinical Controller (Assessments, CDS Insights, Diabetes Care & Medical Camps)
 * @module apps/clinic/modules/31-specialty-clinical/specialty-clinical.controller
 */

import { Body, Controller, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { SpecialtyClinicalService } from './specialty-clinical.service';
import {
  CreateAmendmentInput,
  CreateAssessmentInput,
  CreateCampScreeningInput,
  CreateDiabetesProfileInput,
  CreateGlycemicLogInput,
  CreateMedicalCampInput,
} from './specialty-clinical.types';

@ApiTags('Clinic: 31. Specialty Clinical & Outreach')
@ApiBearerAuth()
@Controller('clinic')
export class SpecialtyClinicalController {
  constructor(private readonly service: SpecialtyClinicalService) {}

  @Get('assessments')
  @RequirePermissions('clinic:encounters:read')
  @ApiOperation({ summary: 'List structured clinical triage & specialty assessments with addenda' })
  listAssessments(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.listAssessments(tenantId, patientId);
  }

  @Post('assessments')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Create signed clinical assessment with automatic MEWS scoring' })
  createAssessment(@Body() dto: CreateAssessmentInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.createAssessment(tenantId, dto);
  }

  @Post('assessments/:id/amendments')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Append an immutable legal addendum to a signed assessment' })
  addAmendment(@Param('id') id: string, @Body() dto: CreateAmendmentInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.addAmendment(tenantId, id, dto);
  }

  @Get('insights')
  @RequirePermissions('clinic:encounters:read')
  @ApiOperation({ summary: 'List clinical decision support alerts & preventive care gaps' })
  listInsights(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.listInsights(tenantId, patientId);
  }

  @Post('insights/evaluate')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Run real-time PostgreSQL clinical decision support scan across vitals, glycemic logs & diabetes gaps' })
  evaluateInsights() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.evaluateInsights(tenantId);
  }

  @Patch('insights/:id/acknowledge')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Acknowledge or override a clinical insight warning with audit attribution' })
  acknowledgeInsight(
    @Param('id') id: string,
    @Body() body: { overrideReason?: string; status?: 'ACKNOWLEDGED' | 'OVERRIDDEN' },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'usr_system';
    return this.service.acknowledgeInsight(tenantId, id, actorId, body.overrideReason, body.status);
  }

  @Get('diabetes/profiles')
  @RequirePermissions('clinic:patients:read')
  @ApiOperation({ summary: 'List enrolled diabetes chronic care profiles' })
  listDiabetesProfiles(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.listDiabetesProfiles(tenantId, patientId);
  }

  @Post('diabetes/profiles')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Enroll a patient into Diabetes Chronic Care Management' })
  createDiabetesProfile(@Body() dto: CreateDiabetesProfileInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.createDiabetesProfile(tenantId, dto);
  }

  @Patch('diabetes/profiles/:id')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Update HbA1c target, regimen, or annual preventive exam dates' })
  updateDiabetesProfile(
    @Param('id') id: string,
    @Body() patch: Partial<CreateDiabetesProfileInput> & { status?: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.updateDiabetesProfile(tenantId, id, patch);
  }

  @Get('diabetes/logs')
  @RequirePermissions('clinic:patients:read')
  @ApiOperation({ summary: 'List point-of-care glycemic excursion logs' })
  listGlycemicLogs(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.listGlycemicLogs(tenantId, patientId);
  }

  @Post('diabetes/logs')
  @RequirePermissions('clinic:vitals:write')
  @ApiOperation({ summary: 'Record glycemic measurement with automated clinical flagging' })
  createGlycemicLog(@Body() dto: CreateGlycemicLogInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.createGlycemicLog(tenantId, dto);
  }

  @Get('camps')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'List community medical outreach camps' })
  listCamps() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.listCamps(tenantId);
  }

  @Post('camps')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Create a community medical outreach camp with GPS perimeter' })
  createCamp(@Body() dto: CreateMedicalCampInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.createCamp(tenantId, dto);
  }

  @Patch('camps/:id')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Update medical camp status, budget, or conclusion notes' })
  updateCamp(
    @Param('id') id: string,
    @Body() patch: { status?: string; budgetSpent?: number; concludedNotes?: string },
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.updateCamp(tenantId, id, patch);
  }

  @Get('camps/:id/screenings')
  @RequirePermissions('clinic:dashboard:read')
  @ApiOperation({ summary: 'List beneficiary screenings recorded at a medical camp' })
  listCampScreenings(@Param('id') campId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.listCampScreenings(tenantId, campId);
  }

  @Post('camps/:id/screenings')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Record a beneficiary screening and atomically increment camp count' })
  createCampScreening(@Param('id') campId: string, @Body() dto: CreateCampScreeningInput) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.service.createCampScreening(tenantId, campId, dto);
  }
}
