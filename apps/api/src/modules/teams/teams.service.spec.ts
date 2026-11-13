/**
 * @fileoverview Unit Test Suite for TeamsService (Module 2)
 * @module modules/teams/teams.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { TeamsService } from './teams.service';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('TeamsService (Module 2)', () => {
  let service: TeamsService;
  const tenantId = 'tenant_enterprise_01';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [TeamsService],
    }).compile();

    service = module.get<TeamsService>(TeamsService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Team Creation & Management', () => {
    it('should create team and auto-assign leader if specified', async () => {
      const team = await service.createTeam(
        {
          name: 'Core Platform Engineering',
          description: 'Platform infrastructure team',
          leaderId: 'usr_lead01',
        },
        tenantId,
      );

      expect(team.id).toMatch(/^team_/);
      expect(team.name).toBe('Core Platform Engineering');

      const members = await service.listTeamMembers(team.id, tenantId);
      expect(members).toHaveLength(1);
      expect(members[0].userId).toBe('usr_lead01');
      expect(members[0].role).toBe('leader');
    });
  });

  describe('Team Membership', () => {
    it('should add members and reject duplicate additions', async () => {
      const team = await service.createTeam({ name: 'DevOps' }, tenantId);

      const member = await service.addMember(team.id, { userId: 'usr_dev01' }, tenantId);
      expect(member.userId).toBe('usr_dev01');
      expect(member.role).toBe('member');

      await expect(
        service.addMember(team.id, { userId: 'usr_dev01' }, tenantId),
      ).rejects.toThrow(ConflictException);
    });

    it('should remove a member from a team', async () => {
      const team = await service.createTeam({ name: 'Security' }, tenantId);
      await service.addMember(team.id, { userId: 'usr_sec01' }, tenantId);

      const res = await service.removeMember(team.id, 'usr_sec01', tenantId);
      expect(res.success).toBe(true);

      const members = await service.listTeamMembers(team.id, tenantId);
      expect(members).toHaveLength(0);
    });
  });

  describe('Invitations Lifecycle', () => {
    it('should issue invitation and allow acceptance via token', async () => {
      const invitation = await service.createInvitation(
        { email: 'newhire@enterprise.com', roleId: 'role_member' },
        tenantId,
      );

      expect(invitation.id).toMatch(/^inv_/);
      expect(invitation.status).toBe('pending');

      const accepted = await service.acceptInvitation(invitation.token);
      expect(accepted.status).toBe('accepted');
    });
  });

  describe('User Preferences', () => {
    it('should return defaults and allow preference updates', async () => {
      const initial = await service.getPreferences('usr_tester', tenantId);
      expect(initial.theme).toBe('system');
      expect(initial.locale).toBe('en-US');

      const updated = await service.updatePreferences(
        'usr_tester',
        { theme: 'dark', locale: 'de-DE' },
        tenantId,
      );

      expect(updated.theme).toBe('dark');
      expect(updated.locale).toBe('de-DE');
    });
  });
});
