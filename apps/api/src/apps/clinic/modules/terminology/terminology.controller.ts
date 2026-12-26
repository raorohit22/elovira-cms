import { Body, Controller, Delete, Get, Param, Patch, Post, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequireAnyPermission } from '../../../../common/decorators/require-permissions.decorator';
import { TerminologyConceptDto, TerminologyService } from './terminology.service';

@ApiTags('Clinic: 28. Terminology & Concept Dictionaries')
@ApiBearerAuth()
@Controller('clinic/terminology')
export class TerminologyController {
  constructor(private readonly terminologyService: TerminologyService) {}

  @Get('concepts')
  @RequireAnyPermission('masters.clinical.read', 'clinic:terminology:read')
  @ApiOperation({ summary: 'List/search clinical terminology concepts (ICD-10, LOINC, SNOMED, RxNorm)' })
  async list(@Query('system') system?: string, @Query('search') search?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const dbRows = await this.terminologyService.listCatalogConcepts(tenantId, system, search);
    if (dbRows.length > 0 || system === 'ALL' || Boolean(search)) {
      return dbRows;
    }
    return this.terminologyService.listConcepts(tenantId, system || 'ICD10');
  }

  @Post('concepts')
  @RequireAnyPermission('masters.clinical.write', 'clinic:terminology:write')
  @ApiOperation({ summary: 'Create clinical diagnosis or terminology concept' })
  create(@Body() dto: TerminologyConceptDto) {
    return this.terminologyService.createCatalogConcept(
      RequestContext.getTenantId() || 'system',
      dto,
      RequestContext.getUserId() || 'system',
    );
  }

  @Patch('concepts/:id')
  @RequireAnyPermission('masters.clinical.write', 'clinic:terminology:write')
  @ApiOperation({ summary: 'Update clinical diagnosis or terminology concept' })
  update(@Param('id') id: string, @Body() dto: Partial<TerminologyConceptDto>) {
    return this.terminologyService.updateCatalogConcept(
      RequestContext.getTenantId() || 'system',
      id,
      dto,
      RequestContext.getUserId() || 'system',
    );
  }

  @Patch('concepts/:id/status')
  @RequireAnyPermission('masters.clinical.write', 'masters.record.archive', 'clinic:terminology:write')
  @ApiOperation({ summary: 'Update status of clinical terminology concept' })
  setStatus(@Param('id') id: string, @Body('status') status: 'Active' | 'Inactive' | 'Archived') {
    return this.terminologyService.updateCatalogConcept(
      RequestContext.getTenantId() || 'system',
      id,
      { status },
      RequestContext.getUserId() || 'system',
    );
  }

  @Delete('concepts/:id')
  @RequireAnyPermission('masters.clinical.write', 'clinic:terminology:write')
  @ApiOperation({ summary: 'Delete clinical terminology concept (blocked if used on encounters)' })
  remove(@Param('id') id: string) {
    return this.terminologyService.deleteCatalogConcept(
      RequestContext.getTenantId() || 'system',
      id,
      RequestContext.getUserId() || 'system',
    );
  }
}
