import { Controller, Get, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PortalService } from './portal.service';

@ApiTags('Clinic: 19. Patient Portal Self-Service')
@ApiBearerAuth()
@Controller('clinic/portal')
export class PortalController {
  constructor(private readonly portalService: PortalService) {}

  @Get(':patientId/summary')
  @RequirePermissions('clinic:portal:read')
  @ApiOperation({ summary: 'Get self-service patient portal summary' })
  async getSummary(@Param('patientId') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.portalService.getPatientPortalSummary(tenantId, patientId);
  }
}
