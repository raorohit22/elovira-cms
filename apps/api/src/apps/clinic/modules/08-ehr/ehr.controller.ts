import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { EhrService } from './ehr.service';

@ApiTags('Clinic: 08. Electronic Health Records (EHR)')
@ApiBearerAuth()
@Controller('clinic/patients')
export class EhrController {
  constructor(private readonly ehrService: EhrService) {}

  @Get(':id/ehr')
  @RequirePermissions('clinic:ehr:read')
  @ApiOperation({ summary: 'Get unified longitudinal EHR chart summary for a patient' })
  @ApiResponse({ status: 200, description: 'EHR chart retrieved successfully' })
  async getEhr(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.ehrService.getPatientEhrSummary(tenantId, patientId);
  }
}
