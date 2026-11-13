/**
 * @fileoverview Theme, Branding & White-Labeling Module (Module 21)
 * @module modules/branding/branding.module
 * @description
 * Encapsulates tenant white-label branding, visual styles, and asset configuration.
 */

import { Module } from '@nestjs/common';
import { BrandingService } from './branding.service';
import { BrandingController } from './branding.controller';

@Module({
  controllers: [BrandingController],
  providers: [BrandingService],
  exports: [BrandingService],
})
export class BrandingModule {}
