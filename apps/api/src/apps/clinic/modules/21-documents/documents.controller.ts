import { Controller, Get, Post, Param, Body } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { RequestContext } from '../../../../common/context/request-context';
import { RequirePermissions } from '../../../../common/decorators/require-permissions.decorator';
import { DocumentsService } from './documents.service';
import { UploadDocumentDto } from '../../dtos/clinic.dtos';

@ApiTags('Clinic: 21. Documents & Attachments')
@ApiBearerAuth()
@Controller('clinic')
export class DocumentsController {
  constructor(private readonly docsService: DocumentsService) {}

  @Get('patients/:id/documents')
  @RequirePermissions('clinic:read')
  @ApiOperation({ summary: 'List secure clinical attachments for a patient' })
  async list(@Param('id') patientId: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.docsService.listDocuments(tenantId, patientId);
  }

  @Post('patients/:id/documents')
  @RequirePermissions('clinic:write')
  @ApiOperation({ summary: 'Upload or register a secure clinical attachment for a patient' })
  @ApiResponse({ status: 201, description: 'Document uploaded and registered successfully' })
  async upload(
    @Param('id') patientId: string,
    @Body() dto: UploadDocumentDto,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const userId = RequestContext.getUserId() || 'system';
    return this.docsService.uploadDocument(tenantId, patientId, dto, undefined, userId);
  }
}
