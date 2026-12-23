/**
 * @fileoverview Search, Indexing & Global Command Center Controller (Module 18)
 * @module modules/search/search.controller
 * @description
 * Exposes backward-compatible document indexing APIs plus authenticated,
 * permission-filtered Global Command Center search, suggestions, and history.
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Post,
  Put,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequestContext } from '../../common/context/request-context';
import {
  RequirePermissions,
  SelfService,
} from '../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { IndexDocumentDto } from './dtos/index-document.dto';
import { SearchQueryDto } from './dtos/search-query.dto';
import {
  GlobalSearchQueryDto,
  RecordSearchVisitDto,
  SaveRecentSearchDto,
} from './dtos/global-search-query.dto';
import {
  ExecuteCommandDto,
  UniversalLookupQueryDto,
  UpdateCommandPreferencesDto,
} from './dtos/command-center.dto';
import { CommandRegistryService } from './command-registry.service';
import { GlobalSearchService } from './global-search.service';
import { CommandPreferencesRepository } from './repositories/command-preferences.repository';
import { SearchService } from './search.service';
import { UniversalLookupService } from './universal-lookup.service';

@ApiTags('Search')
@ApiBearerAuth()
@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly globalSearchService: GlobalSearchService,
    private readonly universalLookupService: UniversalLookupService,
    private readonly commandRegistryService: CommandRegistryService,
    private readonly commandPrefsRepo: CommandPreferencesRepository,
  ) {}

  private resolveUser(req: { user?: AuthenticatedUser }): AuthenticatedUser {
    const user = req.user || RequestContext.getUser();
    if (!user) {
      throw new UnauthorizedException('Authentication context required');
    }
    return user;
  }

  @Get('global')
  @SelfService()
  @ApiOperation({
    summary: 'Execute RBAC-filtered, multi-entity enterprise global search',
  })
  async globalSearch(
    @Req() req: { user?: AuthenticatedUser },
    @Query() query: GlobalSearchQueryDto,
  ) {
    return this.globalSearchService.globalSearch(this.resolveUser(req), query);
  }

  @Get('lookup')
  @SelfService()
  @ApiOperation({ summary: 'Execute exact-match Universal ID Lookup across authorized entities' })
  async lookupIdentifier(
    @Req() req: { user?: AuthenticatedUser },
    @Query() query: UniversalLookupQueryDto,
  ) {
    return this.universalLookupService.lookupByIdentifier(this.resolveUser(req), query.identifier);
  }

  @Get('commands')
  @SelfService()
  @ApiOperation({ summary: 'List permission-filtered Enterprise Command Palette actions' })
  listCommands(@Req() req: { user?: AuthenticatedUser }) {
    return this.commandRegistryService.getAuthorizedCommands(this.resolveUser(req));
  }

  @Post('commands/execute')
  @SelfService()
  @ApiOperation({ summary: 'Validate RBAC permission, confirm, audit & execute a registered command' })
  async executeCommand(
    @Req() req: { user?: AuthenticatedUser },
    @Body() dto: ExecuteCommandDto,
  ) {
    return this.commandRegistryService.executeCommand(this.resolveUser(req), dto);
  }

  @Get('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Read user personal Command Center preferences' })
  async getPreferences(@Req() req: { user?: AuthenticatedUser }) {
    const user = this.resolveUser(req);
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    return this.commandPrefsRepo.getPreferences(tenantId, user.id);
  }

  @Put('preferences')
  @SelfService()
  @ApiOperation({ summary: 'Persist user personal Command Center preferences' })
  async savePreferences(
    @Req() req: { user?: AuthenticatedUser },
    @Body() dto: UpdateCommandPreferencesDto,
  ) {
    const user = this.resolveUser(req);
    const tenantId = user.tenantId || RequestContext.getTenantId() || 'system';
    return this.commandPrefsRepo.savePreferences(tenantId, user.id, dto);
  }

  @Get('suggestions')
  @SelfService()
  @ApiOperation({
    summary: 'Return non-PHI operator and authorized filter suggestions',
  })
  async getSuggestions(
    @Req() req: { user?: AuthenticatedUser },
    @Query('q') q?: string,
  ) {
    return this.globalSearchService.getSuggestions(this.resolveUser(req), q);
  }

  @Get('recent')
  @SelfService()
  @ApiOperation({
    summary: 'List personal recent searches and permission-verified recently viewed records',
  })
  async getRecent(@Req() req: { user?: AuthenticatedUser }) {
    return this.globalSearchService.getRecentContext(this.resolveUser(req));
  }

  @Post('recent')
  @SelfService()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Record a recent search query for the current user' })
  async saveRecent(
    @Req() req: { user?: AuthenticatedUser },
    @Body() dto: SaveRecentSearchDto,
  ) {
    await this.globalSearchService.saveRecentSearch(this.resolveUser(req), dto);
  }

  @Delete('recent')
  @SelfService()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Clear personal recent search history' })
  async clearRecent(@Req() req: { user?: AuthenticatedUser }) {
    await this.globalSearchService.clearRecentHistory(this.resolveUser(req));
  }

  @Post('recent-view')
  @SelfService()
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiOperation({ summary: 'Record an entity visit for the Recently Viewed command feed' })
  async recordVisit(
    @Req() req: { user?: AuthenticatedUser },
    @Body() dto: RecordSearchVisitDto,
  ) {
    await this.globalSearchService.recordEntityVisit(this.resolveUser(req), dto);
  }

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
  @ApiOperation({ summary: 'Execute legacy full-text faceted search' })
  async search(@Query() query: SearchQueryDto) {
    const tenantId = RequestContext.getTenantId() || 'system';
    return this.searchService.search(tenantId, query);
  }
}
