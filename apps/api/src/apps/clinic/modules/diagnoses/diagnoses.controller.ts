import { Controller, Get, Post, Body, Param } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { DiagnosesService } from './diagnoses.service';
import { AddDiagnosisDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 11. Diagnosis Management (ICD-10)')
@ApiBearerAuth()
@Controller('clinic/encounters')
export class DiagnosesController {
  constructor(private readonly diagnosesService: DiagnosesService) {}

  @Post(':id/diagnoses')
  @RequirePermissions('clinic:diagnoses:write')
  @ApiOperation({ summary: 'Attach an ICD-10 coded clinical diagnosis to an encounter' })
  @ApiResponse({ status: 201, description: 'Diagnosis attached successfully' })
  async add(@Param('id') encounterId: string, @Body() dto: AddDiagnosisDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.diagnosesService.addDiagnosis(tenantId, encounterId, dto);
  }

  @Get(':id/diagnoses')
  @RequirePermissions('clinic:diagnoses:read')
  @ApiOperation({ summary: 'List all diagnoses attached to a consultation encounter' })
  async list(@Param('id') encounterId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.diagnosesService.listDiagnoses(tenantId, encounterId);
  }
}
