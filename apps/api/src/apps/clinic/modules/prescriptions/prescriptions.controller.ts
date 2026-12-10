import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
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
}
