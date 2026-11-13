/**
 * @fileoverview User, Team & Membership Management Types (Module 2)
 * @module modules/teams/teams.types
 * @description
 * Defines data structures and contracts for cross-functional teams, member associations,
 * user onboarding invitations, and user-level preference profiles.
 *
 * @enterprise-standard MNC Multi-Tenant Team & Workforce Hierarchy Standard
 */

/**
 * Team or functional department entity within an organization.
 */
export interface TeamRecord {
  id: string;
  name: string;
  description?: string;
  tenantId: string;
  leaderId?: string;
  createdAt: Date;
  updatedAt: Date;
}

/**
 * User membership association within a team.
 */
export interface TeamMemberRecord {
  id: string;
  teamId: string;
  userId: string;
  role: 'leader' | 'member' | 'guest';
  tenantId: string;
  joinedAt: Date;
}

/**
 * Organization onboarding invitation record.
 */
export interface UserInvitationRecord {
  id: string;
  email: string;
  roleId: string;
  teamId?: string;
  tenantId: string;
  token: string;
  status: 'pending' | 'accepted' | 'expired' | 'revoked';
  expiresAt: Date;
  createdAt: Date;
}

/**
 * User personal preferences profile.
 */
export interface UserPreferencesRecord {
  userId: string;
  tenantId: string;
  theme: 'light' | 'dark' | 'system';
  locale: string;
  timezone: string;
  emailNotifications: boolean;
  smsNotifications: boolean;
  updatedAt: Date;
}
