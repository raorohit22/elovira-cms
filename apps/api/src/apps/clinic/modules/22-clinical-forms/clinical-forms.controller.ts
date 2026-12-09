import { Controller, Get, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { ClinicalFormsService, SubmitFormDto } from './clinical-forms.service';

@ApiTags('Clinic: 22. Clinical Forms & JSON Schema Templates')
@ApiBearerAuth()
@Controller('clinic/forms')
export class ClinicalFormsController {
  constructor(private readonly formsService: ClinicalFormsService) {}

  @Get('definitions')
  @RequirePermissions('clinic:forms:read')
  @ApiOperation({ summary: 'List dynamic clinical JSON schema form definitions' })
  async list() {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.formsService.listDefinitions(tenantId);
  }

  @Get('submissions')
  @RequirePermissions('clinic:forms:read')
  @ApiOperation({ summary: 'List submitted clinical intake questionnaires and forms' })
  async listSubmissions(@Query('patientId') patientId?: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.formsService.listSubmissions(tenantId, patientId);
  }

  @Post('submissions')
  @RequirePermissions('clinic:forms:write')
  @ApiOperation({ summary: 'Record answers to clinical form submission' })
  @ApiResponse({ status: 201, description: 'Clinical form submitted successfully' })
  async submit(@Body() body: SubmitFormDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.formsService.submitForm(tenantId, body);
  }
}
