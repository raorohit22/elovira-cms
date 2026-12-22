/**
 * @fileoverview Enterprise Security Center, IP Access Control & Activity Forensics Types
 * @module modules/security-ops/security-center.types
 */

export type IpRuleAction = 'block' | 'allow';
export type IpRuleMode = 'single_ip' | 'cidr_range' | 'trusted_network';
export type IpRuleScope = 'application' | 'tenant' | 'branch' | 'user' | 'policy';
export type IpRuleStatus = 'active' | 'scheduled' | 'expired' | 'unblocked';
export type EventSeverity = 'informational' | 'low' | 'medium' | 'high' | 'critical';
export type InvestigationStatus = 'open' | 'investigating' | 'resolved' | 'false_positive';

export interface IpRuleAssociatedUser {
  id: string;
  fullName: string;
  email: string;
  status?: string;
  lastSeenAt?: string | null;
}

export interface IpRuleExtendedRecord {
  id: string;
  tenantId: string;
  ipAddress: string;
  cidr: string;
  ipVersion: 4 | 6;
  action: IpRuleAction;
  ruleMode: IpRuleMode;
  scope: IpRuleScope;
  targetUserId?: string | null;
  targetUser?: IpRuleAssociatedUser | null;
  associatedUsers?: IpRuleAssociatedUser[];
  associatedUsersCount?: number;
  targetBranchId?: string | null;
  networkName?: string | null;
  reason: string;
  description?: string | null;
  status: IpRuleStatus;
  startsAt?: string | null;
  expiresAt?: string | null;
  unblockedAt?: string | null;
  unblockedBy?: string | null;
  unblockedByName?: string | null;
  unblockReason?: string | null;
  hitCount: number;
  lastHitAt?: string | null;
  createdBy?: string | null;
  createdByName?: string | null;
  approvedBy?: string | null;
  reviewAt?: string | null;
  createdAt: string;
}

export interface IpImpactPreview {
  cidr: string;
  ipVersion: 4 | 6;
  isRange: boolean;
  affectedUsersCount: number;
  affectedUsersSample: Array<{ id: string; fullName: string; email: string }>;
  sharedNetworkWarning: boolean;
  wouldAffectCallerIp: boolean;
  callerIp: string;
  hasActiveEmergencyAllowRule: boolean;
}

export interface SecurityGlobalSettingsRecord {
  tenantId: string;
  enforceAllowlist: boolean;
  blockUnknownDevices: boolean;
  requireMfaOnUntrustedDevice: boolean;
  preventAdminLockout: boolean;
  auditRetentionDays: number;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface SecurityAccessPolicyRecord {
  id: string;
  tenantId: string;
  name: string;
  description?: string | null;
  effect: 'allow' | 'deny' | 'require_mfa';
  priority: number;
  isEnabled: boolean;
  roles: string[];
  roleNames?: string[];
  departmentIds: string[];
  branchIds: string[];
  userIds: string[];
  trustedNetworkIds: string[];
  ipCidrs: string[];
  requireTrustedDevice: boolean;
  allowedDays: number[];
  allowedStartTime?: string | null;
  allowedEndTime?: string | null;
  timezone: string;
  createdBy?: string | null;
  approvedBy?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface SecurityDetectionRuleRecord {
  id: string;
  tenantId: string;
  ruleKey: string;
  name: string;
  description: string;
  threshold: number;
  windowMinutes: number;
  severity: EventSeverity;
  isEnabled: boolean;
  autoBlockEnabled: boolean;
  blockDurationMinutes: number;
  updatedBy?: string | null;
  updatedAt: string;
}

export interface SecurityEventRecord {
  id: string;
  tenantId: string;
  ruleKey?: string | null;
  classification: string;
  severity: EventSeverity;
  userId?: string | null;
  userFullName?: string | null;
  userEmail?: string | null;
  sourceIp?: string | null;
  deviceId?: string | null;
  branchId?: string | null;
  reason: string;
  recommendedAction?: string | null;
  investigationStatus: InvestigationStatus;
  investigatedBy?: string | null;
  investigatedAt?: string | null;
  investigationNotes?: string | null;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface UserLoginEventRecord {
  id: string;
  tenantId: string;
  userId?: string | null;
  userFullName?: string | null;
  userEmail?: string | null;
  sessionId?: string | null;
  deviceId?: string | null;
  ipAddress: string;
  ipVersion: 4 | 6;
  eventType: string;
  status: string;
  failureReason?: string | null;
  branchId?: string | null;
  branchName?: string | null;
  userAgent?: string | null;
  deviceType?: string | null;
  osName?: string | null;
  browserName?: string | null;
  browserVersion?: string | null;
  countryCode?: string | null;
  countryName?: string | null;
  region?: string | null;
  city?: string | null;
  isp?: string | null;
  asn?: string | null;
  reverseDns?: string | null;
  connectionType?: string | null;
  isSuspicious: boolean;
  riskScore: number;
  metadata: Record<string, unknown>;
  createdAt: string;
}

export interface UserDeviceRecord {
  id: string;
  tenantId: string;
  userId: string;
  userFullName?: string | null;
  userEmail?: string | null;
  deviceFingerprint: string;
  deviceName?: string | null;
  deviceType: string;
  osName?: string | null;
  osVersion?: string | null;
  browserName?: string | null;
  browserVersion?: string | null;
  isRegisteredToken: boolean;
  ipAddress: string;
  city?: string | null;
  country?: string | null;
  trusted: boolean;
  trustedBy?: string | null;
  trustedAt?: string | null;
  revokedAt?: string | null;
  lastActiveAt: string;
  createdAt: string;
}

export interface UserSecurityRow {
  id: string;
  email: string;
  username?: string | null;
  fullName: string;
  avatarUrl: string;
  employeeId?: string | null;
  designation?: string | null;
  departmentName?: string | null;
  branchName?: string | null;
  roles: string[];
  accountStatus: string;
  mustChangePassword: boolean;
  lastLoginAt?: string | null;
  lastActiveAt?: string | null;
  lastKnownIp?: string | null;
  currentIp?: string | null;
  ipVersion?: 4 | 6 | null;
  isCurrentIpBlocked: boolean;
  country?: string | null;
  city?: string | null;
  activeSessionCount: number;
  failedLoginsRecent: number;
  untrustedDeviceCount: number;
  sharedIpUserCount: number;
}

export interface UserSecurityProfile {
  user: UserSecurityRow & {
    statusReason?: string | null;
    suspendedAt?: string | null;
    suspensionExpiresAt?: string | null;
  };
  activeSessions: Array<{
    id: string;
    ipAddress?: string | null;
    userAgent?: string | null;
    deviceId?: string | null;
    countryCode?: string | null;
    city?: string | null;
    isLocked: boolean;
    lastActivityAt: string;
    expiresAt: string;
    createdAt: string;
  }>;
  ipHistory: Array<{
    ipAddress: string;
    ipVersion: 4 | 6;
    country?: string | null;
    region?: string | null;
    city?: string | null;
    isp?: string | null;
    asn?: string | null;
    reverseDns?: string | null;
    connectionType?: string | null;
    eventCount: number;
    firstSeenAt: string;
    lastSeenAt: string;
    isBlocked: boolean;
    sharedUsersCount: number;
  }>;
  devices: UserDeviceRecord[];
  restrictions: Array<{
    id: string;
    action: string;
    reason: string;
    expiresAt?: string | null;
    actorId: string;
    actorIp?: string | null;
    createdAt: string;
  }>;
}

export interface SecurityDashboardSummary {
  metrics: {
    totalActiveUsers: number;
    activeSessions: number;
    uniqueIpAddresses: number;
    successfulLoginsToday: number;
    failedLoginsToday: number;
    blockedIpRules: number;
    activeIpRestrictions: number;
    suspiciousEventsOpen: number;
    untrustedDevices: number;
    suspendedUsers: number;
  };
  topIpActivity: Array<{
    ipAddress: string;
    eventCount: number;
    failedCount: number;
    distinctUsers: number;
    lastSeenAt: string;
    isBlocked: boolean;
  }>;
  recentLocations: Array<{
    country: string;
    city?: string | null;
    eventCount: number;
    lastSeenAt: string;
  }>;
  recentSecurityEvents: SecurityEventRecord[];
  activeRestrictions: IpRuleExtendedRecord[];
  recentlyBlockedUsers: Array<{
    userId: string;
    fullName: string;
    email: string;
    status: string;
    statusReason?: string | null;
    suspendedAt?: string | null;
  }>;
}

export interface NetworkEvaluationResult {
  allowed: boolean;
  code?: 'IP_BLOCKED' | 'ALLOWLIST_REQUIRED' | 'POLICY_DENIED' | 'ACCOUNT_SUSPENDED' | 'PASSWORD_RESET_REQUIRED';
  reason?: string;
  ruleId?: string;
  policyId?: string;
}
