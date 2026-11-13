/**
 * @fileoverview User, Team & Membership Management Controller (Module 2)
 * @module modules/teams/teams.controller
 * @description
 * RESTful API endpoints for managing workforce teams, member associations,
 * email invitations, and individual user profile preferences.
 */

import { Controller, Post, Get, Delete, Body, Param, Put } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { TeamsService } from './teams.service';
import { CreateTeamDto } from './dtos/create-team.dto';
import { AddTeamMemberDto } from './dtos/add-team-member.dto';
import { InviteUserDto } from './dtos/invite-user.dto';
import { UpdateUserPreferencesDto } from './dtos/update-preferences.dto';
import { RequirePermissions } from '../../common/decorators/require-permissions.decorator';
import { CurrentTenant } from '../../common/decorators/current-tenant.decorator';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { Public } from '../../common/decorators/public.decorator';
import { AuthenticatedUser } from '../../common/types/auth.types';

@ApiTags('Teams & Workforce Management (Module 2)')
@Controller('teams')
export class TeamsController {
  constructor(private readonly teamsService: TeamsService) {}

  @Post()
  @ApiBearerAuth()
  @RequirePermissions('teams:create')
  @ApiOperation({ summary: 'Create a new team' })
  async createTeam(
    @Body() dto: CreateTeamDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.createTeam(dto, tenantId || 'system');
  }

  @Get()
  @ApiBearerAuth()
  @RequirePermissions('teams:read')
  @ApiOperation({ summary: 'List all teams within the tenant' })
  async listTeams(@CurrentTenant() tenantId: string) {
    return this.teamsService.listTeams(tenantId || 'system');
  }

  @Get(':id')
  @ApiBearerAuth()
  @RequirePermissions('teams:read')
  @ApiOperation({ summary: 'Get team details by ID' })
  async getTeam(
    @Param('id') id: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.getTeam(id, tenantId || 'system');
  }

  @Post(':id/members')
  @ApiBearerAuth()
  @RequirePermissions('teams:write')
  @ApiOperation({ summary: 'Add a member to a team' })
  async addMember(
    @Param('id') teamId: string,
    @Body() dto: AddTeamMemberDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.addMember(teamId, dto, tenantId || 'system');
  }

  @Get(':id/members')
  @ApiBearerAuth()
  @RequirePermissions('teams:read')
  @ApiOperation({ summary: 'List members of a team' })
  async listMembers(
    @Param('id') teamId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.listTeamMembers(teamId, tenantId || 'system');
  }

  @Delete(':id/members/:userId')
  @ApiBearerAuth()
  @RequirePermissions('teams:write')
  @ApiOperation({ summary: 'Remove a user from a team' })
  async removeMember(
    @Param('id') teamId: string,
    @Param('userId') userId: string,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.removeMember(teamId, userId, tenantId || 'system');
  }

  @Post('invitations')
  @ApiBearerAuth()
  @RequirePermissions('teams:invite')
  @ApiOperation({ summary: 'Issue an onboarding invitation' })
  async inviteUser(
    @Body() dto: InviteUserDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.createInvitation(dto, tenantId || 'system');
  }

  @Get('invitations')
  @ApiBearerAuth()
  @RequirePermissions('teams:read')
  @ApiOperation({ summary: 'List pending tenant invitations' })
  async listInvitations(@CurrentTenant() tenantId: string) {
    return this.teamsService.listInvitations(tenantId || 'system');
  }

  @Public()
  @Post('invitations/accept/:token')
  @ApiOperation({ summary: 'Accept invitation via secure token (Public endpoint)' })
  async acceptInvitation(@Param('token') token: string) {
    return this.teamsService.acceptInvitation(token);
  }

  @Get('preferences/me')
  @ApiBearerAuth()
  @RequirePermissions('teams:read')
  @ApiOperation({ summary: 'Get current user preferences' })
  async getPreferences(
    @CurrentUser() user: AuthenticatedUser,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.getPreferences(user.id, tenantId || 'system');
  }

  @Put('preferences/me')
  @ApiBearerAuth()
  @RequirePermissions('teams:write')
  @ApiOperation({ summary: 'Update personal preferences' })
  async updatePreferences(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: UpdateUserPreferencesDto,
    @CurrentTenant() tenantId: string,
  ) {
    return this.teamsService.updatePreferences(user.id, dto, tenantId || 'system');
  }
}
