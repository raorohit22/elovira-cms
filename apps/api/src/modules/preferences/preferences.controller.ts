/**
 * @fileoverview REST Controller for Saved Table Views & Filter Presets (`/preferences/views`)
 * @module modules/preferences/preferences.controller
 */

import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { SelfService } from '../../common/decorators/require-permissions.decorator';
import type { AuthenticatedUser } from '../../common/types/auth.types';
import { CreateSavedViewDto, ListSavedViewsQueryDto, UpdateSavedViewDto } from './dtos/saved-view.dto';
import { PreferencesService } from './preferences.service';

@ApiTags('Platform: User & Table View Preferences')
@ApiBearerAuth()
@Controller('preferences/views')
export class PreferencesController {
  constructor(private readonly preferencesService: PreferencesService) {}

  private resolveUser(req: { user?: AuthenticatedUser }): AuthenticatedUser {
    if (!req.user) {
      throw new UnauthorizedException('Authentication context required');
    }
    return req.user;
  }

  @Get()
  @SelfService()
  @ApiOperation({ summary: 'List personal & organization-shared saved views for a module or filter bar' })
  listViews(
    @Req() req: { user?: AuthenticatedUser },
    @Query() query: ListSavedViewsQueryDto,
  ) {
    return this.preferencesService.listViews(this.resolveUser(req), query);
  }

  @Get('all')
  @SelfService()
  @ApiOperation({ summary: 'List all saved views accessible to the authenticated user across modules' })
  listAllViews(@Req() req: { user?: AuthenticatedUser }) {
    return this.preferencesService.listViews(this.resolveUser(req), {});
  }

  @Post()
  @SelfService()
  @ApiOperation({ summary: 'Create or overwrite a saved table view or filter preset' })
  saveView(
    @Req() req: { user?: AuthenticatedUser },
    @Body() dto: CreateSavedViewDto,
  ) {
    return this.preferencesService.createOrReplaceView(this.resolveUser(req), dto);
  }

  @Patch(':id')
  @SelfService()
  @ApiOperation({ summary: 'Update an existing saved view name, default status, or serialized state' })
  updateView(
    @Req() req: { user?: AuthenticatedUser },
    @Param('id') id: string,
    @Body() dto: UpdateSavedViewDto,
  ) {
    return this.preferencesService.updateView(this.resolveUser(req), id, dto);
  }

  @Delete(':id')
  @SelfService()
  @ApiOperation({ summary: 'Delete a saved personal view (or organization view when authorized)' })
  deleteView(
    @Req() req: { user?: AuthenticatedUser },
    @Param('id') id: string,
  ) {
    return this.preferencesService.deleteView(this.resolveUser(req), id);
  }
}
