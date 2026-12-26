import { Body, Controller, Delete, Get, HttpCode, HttpStatus, NotFoundException, Param, Patch, Post, Query, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission, RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { buildContentDisposition } from '../../../../modules/documents/engine/content-disposition.helper';
import type { UpsertLabTestDto } from './lab-test-catalog.repository';
import { LaboratoryService } from './laboratory.service';
import { CreateLabOrderDto, EnterLabResultDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 13. Laboratory Management')
@ApiBearerAuth()
@Controller('clinic')
export class LaboratoryController {
  constructor(private readonly labService: LaboratoryService) {}

  @Get(['lab/tests', 'lab-tests'])
  @RequireAnyPermission('masters.laboratory.read', 'clinic:lab:read')
  @ApiOperation({ summary: 'List all diagnostic laboratory tests in catalogue' })
  async listAllTests() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.labService.listAllTests(tenantId);
  }

  @Post(['lab/tests', 'lab-tests'])
  @RequireAnyPermission('masters.laboratory.write', 'clinic:lab:write')
  @ApiOperation({ summary: 'Create a diagnostic laboratory test master' })
  async createLabTest(@Body() dto: UpsertLabTestDto) {
    return this.labService.createLabTest(RequestContext.getTenantId() || 'system', dto, RequestContext.getUserId() || 'system');
  }

  @Patch(['lab/tests/:id', 'lab-tests/:id'])
  @RequireAnyPermission('masters.laboratory.write', 'clinic:lab:write')
  @ApiOperation({ summary: 'Update a diagnostic laboratory test master' })
  async updateLabTest(@Param('id') id: string, @Body() dto: Partial<UpsertLabTestDto>) {
    return this.labService.updateLabTest(RequestContext.getTenantId() || 'system', id, dto, RequestContext.getUserId() || 'system');
  }

  @Delete(['lab/tests/:id', 'lab-tests/:id'])
  @RequireAnyPermission('masters.laboratory.write', 'clinic:lab:write')
  @ApiOperation({ summary: 'Delete an unreferenced laboratory test master' })
  async deleteLabTest(@Param('id') id: string) {
    return this.labService.deleteLabTest(RequestContext.getTenantId() || 'system', id, RequestContext.getUserId() || 'system');
  }

  @Get(['lab/orders', 'lab-orders', 'lab/reports', 'lab-reports'])
  @RequirePermissions('clinic:lab:read')
  @ApiOperation({ summary: 'List all diagnostic laboratory orders and reports across clinic' })
  async listAllOrders() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.labService.listAllOrders(tenantId);
  }

  @Post('encounters/:id/lab-orders')
  @RequirePermissions('clinic:lab:write')
  @ApiOperation({ summary: 'Order a diagnostic laboratory test for an encounter' })
  @ApiResponse({ status: 201, description: 'Lab order created successfully' })
  async createOrder(@Param('id') encounterId: string, @Body() dto: CreateLabOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.labService.createLabOrder(tenantId, encounterId, dto);
  }

  @Post('lab-orders/:id/result')
  @RequirePermissions('clinic:lab:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enter laboratory diagnostic test results' })
  async enterResult(@Param('id') id: string, @Body() dto: EnterLabResultDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.labService.enterLabResult(tenantId, id, dto) };
  }

  @Post('lab-orders/:id/verify')
  @RequirePermissions('clinic:lab:verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Certify and verify laboratory test results by a qualified reviewer' })
  async verifyResult(@Param('id') id: string, @Body('reviewer') reviewer: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.labService.verifyLabResult(tenantId, id, reviewer || 'Lab Director') };
  }

  @Get('patients/:id/lab-orders')
  @RequirePermissions('clinic:lab:read')
  @ApiOperation({ summary: 'List all diagnostic lab orders & results for a patient' })
  async listByPatient(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.labService.listLabOrders(tenantId, patientId);
  }

  @Get('lab-orders/:id/preview')
  @RequirePermissions('clinic:lab:read')
  @ApiOperation({ summary: 'Render branded laboratory diagnostic report preview' })
  async previewLabReport(@Param('id') id: string, @Query('paperPreset') paperPreset?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'system';
    try {
      return await this.labService.renderLabReportPreview(tenantId, id, { paperPreset, actorId });
    } catch (err) {
      throw new NotFoundException((err as Error).message);
    }
  }

  @Get('lab-orders/:id/pdf')
  @RequirePermissions('clinic:lab:read')
  @ApiOperation({ summary: 'Download laboratory diagnostic report PDF' })
  async downloadLabReportPdf(
    @Param('id') id: string,
    @Query('paperPreset') paperPreset: string | undefined,
    @Res() res: Response,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'system';
    try {
      const pdf = await this.labService.renderLabReportPdf(tenantId, id, { paperPreset, actorId });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', buildContentDisposition('attachment', pdf.filename));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(pdf.buffer);
    } catch (err) {
      throw new NotFoundException((err as Error).message);
    }
  }
}
