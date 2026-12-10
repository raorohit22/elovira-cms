import { Controller, Get, Post, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { VitalsService } from './vitals.service';
import { RecordVitalsDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 09. Vitals & Clinical Observations')
@ApiBearerAuth()
@Controller('clinic/patients')
export class VitalsController {
  constructor(private readonly vitalsService: VitalsService) {}

  @Post(':id/vitals')
  @RequirePermissions('clinic:vitals:write')
  @ApiOperation({ summary: 'Record patient vital signs and automatically compute BMI' })
  @ApiResponse({ status: 201, description: 'Vitals recorded successfully' })
  async record(
    @Param('id') patientId: string,
    @Body() dto: RecordVitalsDto,
    @Query('encounterId') encounterId?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.vitalsService.recordVitals(tenantId, patientId, dto, encounterId);
  }

  @Get(':id/vitals')
  @RequirePermissions('clinic:vitals:read')
  @ApiOperation({ summary: 'Get historical timeline of vital signs for a patient' })
  async getHistory(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.vitalsService.getVitalsHistory(tenantId, patientId);
  }
}
