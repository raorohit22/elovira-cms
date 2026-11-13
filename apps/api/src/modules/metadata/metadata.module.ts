/**
 * @fileoverview Metadata & Custom Fields Module
 * @module modules/metadata/metadata.module
 */

import { Module } from '@nestjs/common';
import { CustomFieldsService } from './custom-fields.service';
import { CustomFieldsController } from './custom-fields.controller';

@Module({
  controllers: [CustomFieldsController],
  providers: [CustomFieldsService],
  exports: [CustomFieldsService],
})
export class MetadataModule {}
