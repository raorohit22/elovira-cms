import { Body, Controller, Get, NotFoundException, Param, Post, Query, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import type { Response } from 'express';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { buildContentDisposition } from '../../../../modules/documents/engine/content-disposition.helper';
import { PrescriptionsService } from './prescriptions.service';
import { CreatePrescriptionDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 12. Prescription Management')
@ApiBearerAuth()
@Controller('clinic')
export class PrescriptionsController {
  constructor(private readonly prescriptionsService: PrescriptionsService) {}

  @Post('encounters/:id/prescriptions')
  @RequirePermissions('clinic:prescriptions:write')
  @ApiOperation({ summary: 'Authorize medication prescription line items for an encounter' })
  @ApiResponse({ status: 201, description: 'Prescription created successfully' })
  async create(@Param('id') encounterId: string, @Body() dto: CreatePrescriptionDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.prescriptionsService.createPrescription(tenantId, encounterId, dto);
  }

  @Get('patients/:id/prescriptions')
  @RequirePermissions('clinic:prescriptions:read')
  @ApiOperation({ summary: 'List all historical prescriptions authorized for a patient' })
  async list(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.prescriptionsService.listPrescriptions(tenantId, patientId);
  }

  @Get('prescriptions/:id/preview')
  @RequirePermissions('clinic:prescriptions:read')
  @ApiOperation({ summary: 'Render branded prescription HTML print preview' })
  async preview(@Param('id') id: string, @Query('paperPreset') paperPreset?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'system';
    try {
      return await this.prescriptionsService.renderPrescriptionPreview(tenantId, id, { paperPreset, actorId });
    } catch (err) {
      throw new NotFoundException((err as Error).message);
    }
  }

  @Get('prescriptions/:id/pdf')
  @RequirePermissions('clinic:prescriptions:read')
  @ApiOperation({ summary: 'Download rendered prescription PDF document' })
  async downloadPdf(
    @Param('id') id: string,
    @Query('paperPreset') paperPreset: string | undefined,
    @Res() res: Response,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const actorId = RequestContext.getUserId() || 'system';
    try {
      const pdf = await this.prescriptionsService.renderPrescriptionPdf(tenantId, id, { paperPreset, actorId });
      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', buildContentDisposition('attachment', pdf.filename));
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(pdf.buffer);
    } catch (err) {
      throw new NotFoundException((err as Error).message);
    }
  }
}
