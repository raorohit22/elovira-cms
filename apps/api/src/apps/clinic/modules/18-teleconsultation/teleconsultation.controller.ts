import { Controller, Post, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { TeleconsultationService } from './teleconsultation.service';

@ApiTags('Clinic: 18. Teleconsultation')
@ApiBearerAuth()
@Controller('clinic/teleconsultations')
export class TeleconsultationController {
  constructor(private readonly teleService: TeleconsultationService) {}

  @Post()
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Initialize a secure virtual teleconsultation session' })
  async create(@Body() body: { appointmentId: string }) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.teleService.createSession(tenantId, body.appointmentId);
  }
}
