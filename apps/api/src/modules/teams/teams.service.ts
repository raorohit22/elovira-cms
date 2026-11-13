/**
 * @fileoverview User, Team & Membership Management Service (Module 2)
 * @module modules/teams/teams.service
 * @description
 * High-performance enterprise service governing team workspaces, group memberships,
 * collaborative invitations, and personalized user preferences.
 * Enforces strict multi-tenant isolation across all team boundaries.
 *
 * @enterprise-standard MNC Multi-Tenant Team & Workforce Hierarchy Standard
 */

import {
  Injectable,
  Logger,
  NotFoundException,
  ConflictException,
  BadRequestException,
  Optional,
} from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  TeamRecord,
  TeamMemberRecord,
  UserInvitationRecord,
  UserPreferencesRecord,
} from './teams.types';
import { CreateTeamDto } from './dtos/create-team.dto';
import { AddTeamMemberDto } from './dtos/add-team-member.dto';
import { InviteUserDto } from './dtos/invite-user.dto';
import { UpdateUserPreferencesDto } from './dtos/update-preferences.dto';

@Injectable()
export class TeamsService {
  private readonly logger = new Logger(TeamsService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // In-memory data stores scoped by tenant (maps to PostgreSQL in production)
  private readonly teamsStore = new Map<string, TeamRecord>();
  private readonly membersStore = new Map<string, TeamMemberRecord>();
  private readonly invitationsStore = new Map<string, UserInvitationRecord>();
  private readonly preferencesStore = new Map<string, UserPreferencesRecord>();

  // ==========================================
  // 1. TEAM MANAGEMENT
  // ==========================================

  /**
   * Creates a new cross-functional team within the organization.
   *
   * @param dto - Team metadata (name, description, leaderId).
   * @param tenantId - Owning tenant partition identifier.
   * @returns Newly created TeamRecord.
   */
  async createTeam(dto: CreateTeamDto, tenantId: string): Promise<TeamRecord> {
    const teamId = `team_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const team: TeamRecord = {
      id: teamId,
      name: dto.name.trim(),
      description: dto.description?.trim(),
      tenantId,
      leaderId: dto.leaderId,
      createdAt: now,
      updatedAt: now,
    };

    this.teamsStore.set(teamId, team);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO teams (id, name, description, is_active, metadata, tenant_id, created_at, updated_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO UPDATE
           SET name = EXCLUDED.name, description = EXCLUDED.description, updated_at = EXCLUDED.updated_at`,
          [team.id, team.name, team.description || null, true, JSON.stringify({ leaderId: team.leaderId || null }), tenantId, team.createdAt, team.updatedAt],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[TeamsService] DB team write error: ${(err as Error).message}`);
      }
    }

    // If leaderId was specified, automatically register leader as a member
    if (dto.leaderId) {
      await this.addMember(teamId, { userId: dto.leaderId, role: 'leader' }, tenantId);
    }

    this.logger.log(`[Teams] Created team '${team.name}' (ID: ${teamId}, Tenant: ${tenantId})`);
    return team;
  }

  /**
   * Retrieves a team by identifier ensuring tenant scoping.
   */
  async getTeam(teamId: string, tenantId: string): Promise<TeamRecord> {
    const team = this.teamsStore.get(teamId);
    if (!team || team.tenantId !== tenantId) {
      throw new NotFoundException(`Team '${teamId}' not found in tenant '${tenantId}'`);
    }
    return team;
  }

  /**
   * Lists all teams within the tenant.
   */
  async listTeams(tenantId: string): Promise<TeamRecord[]> {
    return Array.from(this.teamsStore.values()).filter((t) => t.tenantId === tenantId);
  }

  // ==========================================
  // 2. TEAM MEMBERSHIP MANAGEMENT
  // ==========================================

  /**
   * Adds a user to a team with a designated role.
   *
   * @param teamId - Target team identifier.
   * @param dto - User ID and role ('leader', 'member', 'guest').
   * @param tenantId - Multi-tenant context.
   */
  async addMember(
    teamId: string,
    dto: AddTeamMemberDto,
    tenantId: string,
  ): Promise<TeamMemberRecord> {
    await this.getTeam(teamId, tenantId); // Validate team existence & tenant ownership

    // Check if user is already a member
    const existing = Array.from(this.membersStore.values()).find(
      (m) => m.teamId === teamId && m.userId === dto.userId && m.tenantId === tenantId,
    );
    if (existing) {
      throw new ConflictException(`User '${dto.userId}' is already a member of team '${teamId}'`);
    }

    const memberId = `tm_${crypto.randomBytes(8).toString('hex')}`;
    const member: TeamMemberRecord = {
      id: memberId,
      teamId,
      userId: dto.userId,
      role: dto.role || 'member',
      tenantId,
      joinedAt: new Date(),
    };

    this.membersStore.set(memberId, member);
    this.logger.log(`[Teams] User '${dto.userId}' added to team '${teamId}' as '${member.role}'`);
    return member;
  }

  /**
   * Lists all members of a team.
   */
  async listTeamMembers(teamId: string, tenantId: string): Promise<TeamMemberRecord[]> {
    await this.getTeam(teamId, tenantId);
    return Array.from(this.membersStore.values()).filter(
      (m) => m.teamId === teamId && m.tenantId === tenantId,
    );
  }

  /**
   * Removes a user from a team.
   */
  async removeMember(teamId: string, userId: string, tenantId: string): Promise<{ success: boolean }> {
    await this.getTeam(teamId, tenantId);
    const member = Array.from(this.membersStore.values()).find(
      (m) => m.teamId === teamId && m.userId === userId && m.tenantId === tenantId,
    );
    if (!member) {
      throw new NotFoundException(`Member '${userId}' is not in team '${teamId}'`);
    }

    this.membersStore.delete(member.id);
    this.logger.log(`[Teams] Removed user '${userId}' from team '${teamId}'`);
    return { success: true };
  }

  // ==========================================
  // 3. INVITATION LIFECYCLE
  // ==========================================

  /**
   * Creates an onboarding invitation for a prospective team member.
   */
  async createInvitation(dto: InviteUserDto, tenantId: string): Promise<UserInvitationRecord> {
    const invitationId = `inv_${crypto.randomBytes(8).toString('hex')}`;
    const token = crypto.randomBytes(24).toString('hex');
    const now = new Date();
    const expiresAt = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000); // 7-day TTL

    const invitation: UserInvitationRecord = {
      id: invitationId,
      email: dto.email.toLowerCase().trim(),
      roleId: dto.roleId,
      teamId: dto.teamId,
      tenantId,
      token,
      status: 'pending',
      expiresAt,
      createdAt: now,
    };

    this.invitationsStore.set(invitationId, invitation);
    this.logger.log(`[Teams] Created invitation '${invitationId}' for '${invitation.email}'`);
    return invitation;
  }

  /**
   * Lists all pending invitations for a tenant.
   */
  async listInvitations(tenantId: string): Promise<UserInvitationRecord[]> {
    return Array.from(this.invitationsStore.values()).filter((i) => i.tenantId === tenantId);
  }

  /**
   * Accepts an invitation using its secure token.
   */
  async acceptInvitation(token: string): Promise<UserInvitationRecord> {
    const invitation = Array.from(this.invitationsStore.values()).find((i) => i.token === token);
    if (!invitation) {
      throw new NotFoundException('Invalid or expired invitation token');
    }
    if (invitation.status !== 'pending' || new Date() > invitation.expiresAt) {
      throw new BadRequestException('Invitation is no longer active');
    }

    invitation.status = 'accepted';
    this.logger.log(`[Teams] Invitation '${invitation.id}' accepted for '${invitation.email}'`);
    return invitation;
  }

  // ==========================================
  // 4. USER PREFERENCES
  // ==========================================

  /**
   * Retrieves user preferences, returning standard enterprise defaults if not yet customized.
   */
  async getPreferences(userId: string, tenantId: string): Promise<UserPreferencesRecord> {
    const key = `${tenantId}:${userId}`;
    const existing = this.preferencesStore.get(key);
    if (existing) {
      return existing;
    }

    return {
      userId,
      tenantId,
      theme: 'system',
      locale: 'en-US',
      timezone: 'UTC',
      emailNotifications: true,
      smsNotifications: false,
      updatedAt: new Date(),
    };
  }

  /**
   * Updates user preferences for the current user session.
   */
  async updatePreferences(
    userId: string,
    dto: UpdateUserPreferencesDto,
    tenantId: string,
  ): Promise<UserPreferencesRecord> {
    const current = await this.getPreferences(userId, tenantId);
    const updated: UserPreferencesRecord = {
      ...current,
      theme: dto.theme ?? current.theme,
      locale: dto.locale ?? current.locale,
      timezone: dto.timezone ?? current.timezone,
      emailNotifications: dto.emailNotifications ?? current.emailNotifications,
      smsNotifications: dto.smsNotifications ?? current.smsNotifications,
      updatedAt: new Date(),
    };

    const key = `${tenantId}:${userId}`;
    this.preferencesStore.set(key, updated);
    return updated;
  }
}
