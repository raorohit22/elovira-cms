import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { TerminologyService } from './terminology.service';

@ApiTags('Clinic: 28. Terminology & Concept Dictionaries')
@ApiBearerAuth()
@Controller('clinic/terminology')
export class TerminologyController {
  constructor(private readonly terminologyService: TerminologyService) {}

  @Get('concepts')
  @RequirePermissions('clinic:terminology:read')
  @ApiOperation({ summary: 'Search clinical concepts (ICD-10, LOINC, SNOMED)' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.terminologyService.listConcepts(tenantId);
  }
}
