import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { ConsentService } from './consent.service';
import { RecordPatientConsentDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 27. Audit & Patient Consent Directives')
@ApiBearerAuth()
@Controller('clinic')
export class ConsentController {
  constructor(private readonly consentService: ConsentService) {}

  @Get('patients/:id/consents')
  @RequirePermissions('clinic:consents:read')
  @ApiOperation({ summary: 'List granted patient consent directives and authorizations' })
  async list(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.consentService.listConsents(tenantId, patientId);
  }

  @Post('patients/:id/consents')
  @RequirePermissions('clinic:consents:write')
  @ApiOperation({ summary: 'Record a clinical treatment or privacy consent directive for a patient' })
  @ApiResponse({ status: 201, description: 'Consent directive recorded successfully' })
  async record(
    @Param('id') patientId: string,
    @Body() dto: RecordPatientConsentDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.consentService.recordConsent(tenantId, patientId, dto);
  }
}
