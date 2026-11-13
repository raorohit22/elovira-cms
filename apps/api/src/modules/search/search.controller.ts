/**
 * @fileoverview Search, Indexing & Query Controller (Module 18)
 * @module modules/search/search.controller
 * @description
 * RESTful interface for indexing arbitrary domain entities and executing
 * relevance-ranked full-text queries with faceted filtering.
 */

import { Controller, Post, Get, Delete, Body, Param, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { RequestContext } from '../../common/context/request-context';
import { SearchService } from './search.service';
import { IndexDocumentDto } from './dtos/index-document.dto';
import { SearchQueryDto } from './dtos/search-query.dto';

@ApiTags('Search')
@ApiBearerAuth()
@Controller('search')
export class SearchController {
  constructor(private readonly searchService: SearchService) {}

  @Post('index')
  @RequirePermissions('search:write')
  @ApiOperation({ summary: 'Index or update a document in the search index' })
  async indexDocument(@Body() dto: IndexDocumentDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.searchService.indexDocument(tenantId, dto);
  }

  @Delete('index/:id')
  @RequirePermissions('search:write')
  @ApiOperation({ summary: 'Remove a document from the search index' })
  async removeDocument(@Param('id') id: string) {
    const tenantId = RequestContext.getTenantId() || 'system';
    await this.searchService.removeDocument(tenantId, id);
    return { success: true };
  }

  @Get()
  @RequirePermissions('search:read')
  @ApiOperation({ summary: 'Execute full-text faceted search' })
  async search(@Query() query: SearchQueryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.searchService.search(tenantId, query);
  }
}
