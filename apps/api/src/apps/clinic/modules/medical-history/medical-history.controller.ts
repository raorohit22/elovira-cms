import { Controller, Get, Put, Post, Patch, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { MedicalHistoryService } from './medical-history.service';
import {
  CreateAllergyDto,
  UpdateAllergyStatusDto,
  UpsertMedicalHistoryDto,
} from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 10. Medical History & Allergies')
@ApiBearerAuth()
@Controller('clinic/patients')
export class MedicalHistoryController {
  constructor(private readonly historyService: MedicalHistoryService) {}

  @Get(':id/history')
  @RequirePermissions('clinic:patients:read')
  @ApiOperation({ summary: 'Retrieve patient anamnesis and allergies' })
  async get(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.getHistory(tenantId, patientId);
  }

  @Put(':id/history')
  @RequirePermissions('clinic:patients:write')
  @ApiOperation({ summary: 'Create or update patient longitudinal medical history & anamnesis' })
  @ApiResponse({ status: 200, description: 'Medical history saved successfully' })
  async upsert(@Param('id') patientId: string, @Body() dto: UpsertMedicalHistoryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.upsertHistory(tenantId, patientId, dto);
  }

  @Post(':id/allergies')
  @RequirePermissions('clinic:patients:write')
  @ApiOperation({ summary: 'Record a patient allergy alert' })
  @ApiResponse({ status: 201, description: 'Allergy recorded successfully' })
  async addAllergy(@Param('id') patientId: string, @Body() dto: CreateAllergyDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.addAllergy(tenantId, patientId, dto);
  }

  @Patch(':id/allergies/:allergyId')
  @RequirePermissions('clinic:patients:write')
  @ApiOperation({ summary: 'Update patient allergy clinical status (ACTIVE/INACTIVE/RESOLVED)' })
  async updateAllergyStatus(
    @Param('id') patientId: string,
    @Param('allergyId') allergyId: string,
    @Body() dto: UpdateAllergyStatusDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.historyService.updateAllergyStatus(tenantId, patientId, allergyId, dto);
  }
}
