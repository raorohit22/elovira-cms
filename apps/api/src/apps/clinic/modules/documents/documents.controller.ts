import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Param,
  Post,
  Res,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { RequestContext } from '../../../../common/context/request-context';
import { CurrentUser } from '../../../../common/decorators/current-user.decorator';
import {
  RequireAnyPermission,
  RequirePermissions,
} from '../../../../common/decorators/require-permissions.decorator';
import { AuthenticatedUser } from '../../../../common/types/auth.types';
import { DocumentCategory } from '../../clinic.types';
import { buildContentDisposition } from '../../../../modules/documents/engine/content-disposition.helper';
import { DocumentsService } from './documents.service';

@ApiTags('Clinic: 21. Documents & Attachments')
@ApiBearerAuth()
@Controller('clinic')
export class DocumentsController {
  constructor(private readonly docsService: DocumentsService) {}

  @Get('documents')
  @RequireAnyPermission('clinic:documents:read', 'own:documents:read')
  @ApiOperation({ summary: 'List recent clinical attachments across the clinic or own patient records' })
  async listRecent(@CurrentUser() user: AuthenticatedUser) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.docsService.listRecentDocuments(tenantId, user);
  }

  @Get('patients/:id/documents')
  @RequireAnyPermission('clinic:documents:read', 'own:documents:read')
  @ApiOperation({ summary: 'List secure clinical attachments for a patient' })
  async list(
    @Param('id') patientId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.docsService.listDocuments(tenantId, patientId, user);
  }

  @Post('patients/:id/documents')
  @RequirePermissions('clinic:documents:write')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  @ApiOperation({ summary: 'Upload and encrypt a binary clinical attachment via multipart/form-data' })
  @ApiResponse({ status: 201, description: 'Document uploaded and encrypted successfully' })
  async upload(
    @Param('id') patientId: string,
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body()
    body: {
      documentName?: string;
      documentCategory?: DocumentCategory;
      mimeType?: string;
      encounterId?: string;
    },
    @CurrentUser() user: AuthenticatedUser,
  ) {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Multipart binary file field "file" is required');
    }

    const tenantId = RequestContext.getTenantId() || 'system';
    const userId = user?.id || RequestContext.getUserId() || 'system';
    const documentName = (body?.documentName || file.originalname || 'document.bin').trim();
    const mimeType = body?.mimeType || file.mimetype || 'application/octet-stream';

    return this.docsService.uploadDocument(
      tenantId,
      patientId,
      {
        documentName,
        documentCategory: body?.documentCategory || 'LAB_SCAN',
        mimeType,
        encounterId: body?.encounterId,
        fileSizeBytes: file.size || file.buffer.length,
      },
      file.buffer,
      userId,
    );
  }

  @Get('patients/:id/documents/:docId/content')
  @RequireAnyPermission('clinic:documents:read', 'own:documents:read')
  @ApiOperation({ summary: 'Download decrypted clinical attachment binary for a patient' })
  async downloadForPatient(
    @Param('id') patientId: string,
    @Param('docId') docId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const result = await this.docsService.downloadDocumentContent(tenantId, docId, user, patientId);
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', result.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(result.buffer);
  }

  @Get('documents/:docId/download')
  @RequireAnyPermission('clinic:documents:read', 'own:documents:read')
  @ApiOperation({ summary: 'Download decrypted clinical attachment binary by document ID' })
  async downloadById(
    @Param('docId') docId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const tenantId = RequestContext.getTenantId() || 'system';
    const result = await this.docsService.downloadDocumentContent(tenantId, docId, user);
    res.setHeader('Content-Type', result.mimeType);
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', result.filename));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(result.buffer);
  }
}
