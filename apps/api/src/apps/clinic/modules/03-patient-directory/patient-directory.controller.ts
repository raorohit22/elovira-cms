import { Controller, Get, Patch, Delete, Param, Query, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { PatientDirectoryService } from './patient-directory.service';
import { UpdatePatientDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 03. Patient Directory & Search')
@ApiBearerAuth()
@Controller('clinic/patients')
export class PatientDirectoryController {
  constructor(private readonly directoryService: PatientDirectoryService) {}

  @Get()
  @RequirePermissions('clinic:patients:read')
  @ApiOperation({ summary: 'Search patient directory by name, MRN, or phone number' })
  @ApiResponse({ status: 200, description: 'Matching patient candidates returned' })
  async search(@Query('q') query?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.directoryService.searchPatients(tenantId, query || '');
  }

  @Get(':idOrMrn')
  @RequirePermissions('clinic:patients:read')
  @ApiOperation({ summary: 'Retrieve patient master demographic profile by ID or MRN' })
  @ApiResponse({ status: 200, description: 'Patient record found' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async getById(@Param('idOrMrn') idOrMrn: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.directoryService.getPatient(tenantId, idOrMrn);
  }

  @Patch(':id')
  @RequirePermissions('clinic:patients:write')
  @ApiOperation({ summary: 'Update patient demographic details' })
  @ApiResponse({ status: 200, description: 'Patient updated successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async update(@Param('id') id: string, @Body() dto: UpdatePatientDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.directoryService.updatePatient(tenantId, id, dto);
  }

  @Delete(':id')
  @RequirePermissions('clinic:patients:write')
  @ApiOperation({ summary: 'Soft-archive a patient record (is_active = false)' })
  @ApiResponse({ status: 200, description: 'Patient archived successfully' })
  @ApiResponse({ status: 404, description: 'Patient not found' })
  async remove(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.directoryService.deletePatient(tenantId, id);
  }
}
