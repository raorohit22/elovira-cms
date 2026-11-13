import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { MedicalHistoryService } from './medical-history.service';

@ApiTags('Clinic: 10. Medical History & Allergies')
@ApiBearerAuth()
@Controller('clinic/patients')
export class MedicalHistoryController {
  constructor(private readonly historyService: MedicalHistoryService) {}

  @Get(':id/history')
  @RequirePermissions('patients:read')
  @ApiOperation({ summary: 'Retrieve patient anamnesis and allergies' })
  async get(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.getHistory(tenantId, patientId);
  }
}
