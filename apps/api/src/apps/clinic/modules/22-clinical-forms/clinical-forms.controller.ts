import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { ClinicalFormsService } from './clinical-forms.service';

@ApiTags('Clinic: 22. Clinical Forms & JSON Schema Templates')
@ApiBearerAuth()
@Controller('clinic/forms')
export class ClinicalFormsController {
  constructor(private readonly formsService: ClinicalFormsService) {}

  @Get('definitions')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List dynamic clinical JSON schema form definitions' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.formsService.listDefinitions(tenantId);
  }
}
