import { Controller, Post, Get, Param, Body, Res } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { Response } from 'express';
import { FileStorageService } from './file-storage.service';
import { UploadFileMetadataDto } from './dtos/upload-file.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Files & Media Storage')
@Controller('files')
export class FilesController {
  constructor(private readonly storageService: FileStorageService) {}

  @Post('upload')
  @ApiBearerAuth()
  @RequirePermissions('files:upload')
  @ApiOperation({ summary: 'Register and upload a new asset metadata' })
  async uploadFile(@Body() dto: UploadFileMetadataDto) {
    // Simulated buffer for metadata-driven registration
    const buffer = Buffer.from('mock binary file payload for testing');
    return this.storageService.storeFile(
      dto.originalName,
      dto.mimeType,
      buffer,
      dto.isPrivate,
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
  @ApiOperation({ summary: 'Download raw physical binary content for an asset' })
  async downloadContent(
    @Param('id') fileId: string,
    @CurrentUser() user: AuthenticatedUser,
    @Res() res: Response,
  ) {
    const { metadata, buffer } = await this.storageService.downloadFileContent(fileId, user);
    res.setHeader('Content-Type', metadata.mimeType);
    res.setHeader('Content-Disposition', `attachment; filename="${metadata.originalName}"`);
    res.send(buffer);
  }
}
