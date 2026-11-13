import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { LaboratoryService } from './laboratory.service';
import { CreateLabOrderDto, EnterLabResultDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 13. Laboratory Management')
@ApiBearerAuth()
@Controller('clinic')
export class LaboratoryController {
  constructor(private readonly labService: LaboratoryService) {}

  @Post('encounters/:id/lab-orders')
  @RequirePermissions('lab:write')
  @ApiOperation({ summary: 'Order a diagnostic laboratory test for an encounter' })
  @ApiResponse({ status: 201, description: 'Lab order created successfully' })
  async createOrder(@Param('id') encounterId: string, @Body() dto: CreateLabOrderDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.labService.createLabOrder(tenantId, encounterId, dto);
  }

  @Post('lab-orders/:id/result')
  @RequirePermissions('lab:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Enter laboratory diagnostic test results' })
  async enterResult(@Param('id') id: string, @Body() dto: EnterLabResultDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.labService.enterLabResult(tenantId, id, dto) };
  }

  @Post('lab-orders/:id/verify')
  @RequirePermissions('lab:verify')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Certify and verify laboratory test results by a qualified reviewer' })
  async verifyResult(@Param('id') id: string, @Body('reviewer') reviewer: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.labService.verifyLabResult(tenantId, id, reviewer || 'Lab Director') };
  }

  @Get('patients/:id/lab-orders')
  @RequirePermissions('lab:read')
  @ApiOperation({ summary: 'List all diagnostic lab orders & results for a patient' })
  async listByPatient(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.labService.listLabOrders(tenantId, patientId);
  }
}
