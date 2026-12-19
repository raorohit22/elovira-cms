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
import { ApiBearerAuth, ApiConsumes, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Response } from 'express';
import { buildContentDisposition } from '../documents/engine/content-disposition.helper';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';
import { FileStorageService } from './file-storage.service';

@ApiTags('Files & Media Storage')
@Controller('files')
export class FilesController {
  constructor(private readonly storageService: FileStorageService) {}

  @Post('upload')
  @ApiBearerAuth()
  @RequirePermissions('files:upload')
  @ApiConsumes('multipart/form-data')
  @UseInterceptors(
    FileInterceptor('file', {
      limits: { fileSize: 50 * 1024 * 1024 },
    }),
  )
  @ApiOperation({ summary: 'Upload and encrypt a binary asset via multipart/form-data' })
  async uploadFile(
    @UploadedFile() file: Express.Multer.File | undefined,
    @Body() body: { isPrivate?: string | boolean; originalName?: string; mimeType?: string },
  ) {
    if (!file || !file.buffer || file.buffer.length === 0) {
      throw new BadRequestException('Multipart binary payload field "file" is required');
    }

    const isPrivate =
      body?.isPrivate === undefined
        ? true
        : body.isPrivate === true || body.isPrivate === 'true';

    return this.storageService.storeFile(
      body?.originalName || file.originalname,
      body?.mimeType || file.mimetype,
      file.buffer,
      isPrivate,
    );
  }

  @Get(':id/download')
  @ApiBearerAuth()
  @RequirePermissions('files:read')
  @ApiOperation({ summary: 'Access-controlled download verification for private/public files' })
  async downloadFile(
    @Param('id') fileId: string,
    @CurrentUser() user: AuthenticatedUser,
  ) {
    return this.storageService.getFileForDownload(fileId, user);
  }

  @Get(':id/content')
  @ApiBearerAuth()
  @RequirePermissions('files:read')
  @ApiOperation({ summary: 'Download raw decrypted binary content for an asset' })
  async downloadContent(
    @Param('id') fileId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const { metadata, buffer } = await this.storageService.downloadFileContent(fileId, user);
    res.setHeader('Content-Type', metadata.mimeType);
    res.setHeader('Content-Disposition', buildContentDisposition('attachment', metadata.originalName));
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.send(buffer);
  }
}
