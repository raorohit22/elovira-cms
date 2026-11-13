/**
 * @fileoverview Search, Indexing & Query Module (Module 18)
 * @module modules/search/search.module
 * @description
 * Bundles search inverted-index services and query controllers.
 */

import { Module } from '@nestjs/common';
import { SearchService } from './search.service';
import { SearchController } from './search.controller';

@Module({
  controllers: [SearchController],
  providers: [SearchService],
  exports: [SearchService],
})
export class SearchModule {}
