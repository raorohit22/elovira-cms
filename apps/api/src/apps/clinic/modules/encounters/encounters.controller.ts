import { Controller, Get, Post, Patch, Body, Param, Query, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { EncountersService } from './encounters.service';
import { CreateEncounterDto, UpdateEncounterDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 07. Clinical Encounters')
@ApiBearerAuth()
@Controller('clinic/encounters')
export class EncountersController {
  constructor(private readonly encountersService: EncountersService) {}

  @Post()
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Start a clinical consultation encounter' })
  @ApiResponse({ status: 201, description: 'Encounter started successfully' })
  async start(@Body() dto: CreateEncounterDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.encountersService.startEncounter(tenantId, dto);
  }

  @Get()
  @RequirePermissions('clinic:encounters:read')
  @ApiOperation({ summary: 'List clinical encounters with optional patient/practitioner/status filters' })
  async list(
    @Query('patientId') patientId?: string,
    @Query('practitionerId') practitionerId?: string,
    @Query('status') status?: string,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.encountersService.listEncounters(tenantId, { patientId, practitionerId, status });
  }

  @Get(':id')
  @RequirePermissions('clinic:encounters:read')
  @ApiOperation({ summary: 'Retrieve consultation encounter details' })
  async get(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.encountersService.getEncounter(tenantId, id);
  }

  @Patch(':id')
  @RequirePermissions('clinic:encounters:write')
  @ApiOperation({ summary: 'Update SOAP clinical notes on an in-progress encounter' })
  @ApiResponse({ status: 200, description: 'Encounter SOAP notes updated' })
  @ApiResponse({ status: 409, description: 'Encounter already finalized and locked' })
  async update(@Param('id') id: string, @Body() dto: UpdateEncounterDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.encountersService.updateEncounter(tenantId, id, dto);
  }

  @Post(':id/finalize')
  @RequirePermissions('clinic:encounters:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Finalize and lock clinical consultation encounter' })
  @ApiResponse({ status: 200, description: 'Encounter locked successfully' })
  async finalize(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.encountersService.finalizeEncounter(tenantId, id) };
  }
}
