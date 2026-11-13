import { Controller, Get, Post, Body, Param, HttpCode, HttpStatus } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { EncountersService } from './encounters.service';
import { CreateEncounterDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 07. Clinical Encounters')
@ApiBearerAuth()
@Controller('clinic/encounters')
export class EncountersController {
  constructor(private readonly encountersService: EncountersService) {}

  @Post()
  @RequirePermissions('encounters:write')
  @ApiOperation({ summary: 'Start a clinical consultation encounter' })
  @ApiResponse({ status: 201, description: 'Encounter started successfully' })
  async start(@Body() dto: CreateEncounterDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.encountersService.startEncounter(tenantId, dto);
  }

  @Get(':id')
  @RequirePermissions('encounters:read')
  @ApiOperation({ summary: 'Retrieve consultation encounter details' })
  async get(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.encountersService.getEncounter(tenantId, id);
  }

  @Post(':id/finalize')
  @RequirePermissions('encounters:write')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Finalize and lock clinical consultation encounter' })
  @ApiResponse({ status: 200, description: 'Encounter locked successfully' })
  async finalize(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return { success: await this.encountersService.finalizeEncounter(tenantId, id) };
  }
}
