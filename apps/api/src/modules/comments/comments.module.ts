/**
 * @fileoverview Comments, Notes & Tagging Module (Module 33)
 * @module modules/comments/comments.module
 * @description
 * Bundles polymorphic commenting, mention parsing, and categorization tag taxonomies.
 */

import { Module } from '@nestjs/common';
import { CommentsService } from './comments.service';
import { CommentsController } from './comments.controller';

@Module({
  controllers: [CommentsController],
  providers: [CommentsService],
  exports: [CommentsService],
})
export class CommentsModule {}
