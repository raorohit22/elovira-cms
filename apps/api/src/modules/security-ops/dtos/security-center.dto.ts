/**
 * @fileoverview Validated DTO Contracts for Security Center & IP Access Control APIs
 * @module modules/security-ops/dtos/security-center.dto
 */

import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsIn,
  IsInt,
  IsNotEmpty,
  IsOptional,
  IsString,
  Max,
  Min,
} from 'class-validator';
import type { EventSeverity, InvestigationStatus, IpRuleAction, IpRuleMode, IpRuleScope } from '../security-center.types';

export class PreviewIpImpactDto {
  @ApiProperty({ example: '192.168.1.0/24' })
  @IsString()
  @IsNotEmpty()
  ipAddress!: string;

  @ApiPropertyOptional({ enum: ['application', 'tenant', 'branch', 'user', 'policy'] })
  @IsOptional()
  @IsIn(['application', 'tenant', 'branch', 'user', 'policy'])
  scope?: IpRuleScope;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetBranchId?: string;
}

export class CreateEnterpriseIpRuleDto {
  @ApiProperty({ example: '203.0.113.0/24' })
  @IsString()
  @IsNotEmpty()
  ipAddress!: string;

  @ApiProperty({ enum: ['block', 'allow'] })
  @IsIn(['block', 'allow'])
  action!: IpRuleAction;

  @ApiPropertyOptional({ enum: ['single_ip', 'cidr_range', 'trusted_network'] })
  @IsOptional()
  @IsIn(['single_ip', 'cidr_range', 'trusted_network'])
  ruleMode?: IpRuleMode;

  @ApiPropertyOptional({ enum: ['application', 'tenant', 'branch', 'user', 'policy'] })
  @IsOptional()
  @IsIn(['application', 'tenant', 'branch', 'user', 'policy'])
  scope?: IpRuleScope;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetUserId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetBranchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  networkName?: string;

  @ApiProperty({ example: 'Multiple failed authentication attempts' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional({
    enum: ['permanent', '15m', '1h', '6h', '24h', '7d', '30d', 'custom'],
  })
  @IsOptional()
  @IsIn(['permanent', '15m', '1h', '6h', '24h', '7d', '30d', 'custom'])
  durationPreset?: 'permanent' | '15m' | '1h' | '6h' | '24h' | '7d' | '30d' | 'custom';

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  startsAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  reviewAt?: string;

  @ApiPropertyOptional({ description: 'Explicit acknowledgement required when blocking an IP shared by multiple clinic users' })
  @IsOptional()
  @IsBoolean()
  confirmSharedNetworkBlock?: boolean;
}

export class UpdateEnterpriseIpRuleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  ipAddress?: string;

  @ApiPropertyOptional({ enum: ['block', 'allow'] })
  @IsOptional()
  @IsIn(['block', 'allow'])
  action?: IpRuleAction;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  reason?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  networkName?: string;

  @ApiPropertyOptional({ enum: ['application', 'tenant', 'branch', 'user', 'policy'] })
  @IsOptional()
  @IsIn(['application', 'tenant', 'branch', 'user', 'policy'])
  scope?: IpRuleScope;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  targetBranchId?: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  expiresAt?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsDateString()
  reviewAt?: string | null;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  approve?: boolean;
}

export class UnblockIpRuleDto {
  @ApiProperty({ example: 'Verified legitimate clinic NAT gateway' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}

export class UpdateGlobalSecuritySettingsDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  enforceAllowlist?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  blockUnknownDevices?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requireMfaOnUntrustedDevice?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  preventAdminLockout?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(3650)
  auditRetentionDays?: number;
}

export class CreateAccessPolicyDto {
  @ApiProperty({ example: 'Restrict Admin Settings to Main Office Network' })
  @IsString()
  @IsNotEmpty()
  name!: string;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  description?: string;

  @ApiProperty({ enum: ['allow', 'deny', 'require_mfa'] })
  @IsIn(['allow', 'deny', 'require_mfa'])
  effect!: 'allow' | 'deny' | 'require_mfa';

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1000)
  priority?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  roles?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  departmentIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  branchIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  userIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  trustedNetworkIds?: string[];

  @ApiPropertyOptional({ type: [String] })
  @IsOptional()
  @IsArray()
  ipCidrs?: string[];

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  requireTrustedDevice?: boolean;

  @ApiPropertyOptional({ type: [Number] })
  @IsOptional()
  @IsArray()
  allowedDays?: number[];

  @ApiPropertyOptional({ example: '08:00' })
  @IsOptional()
  @IsString()
  allowedStartTime?: string;

  @ApiPropertyOptional({ example: '20:00' })
  @IsOptional()
  @IsString()
  allowedEndTime?: string;

  @ApiPropertyOptional({ example: 'Asia/Kolkata' })
  @IsOptional()
  @IsString()
  timezone?: string;
}

export class UpdateDetectionRuleDto {
  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(500)
  threshold?: number;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(1440)
  windowMinutes?: number;

  @ApiPropertyOptional({ enum: ['informational', 'low', 'medium', 'high', 'critical'] })
  @IsOptional()
  @IsIn(['informational', 'low', 'medium', 'high', 'critical'])
  severity?: EventSeverity;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  isEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsBoolean()
  autoBlockEnabled?: boolean;

  @ApiPropertyOptional()
  @IsOptional()
  @IsInt()
  @Min(5)
  @Max(43200)
  blockDurationMinutes?: number;
}

export class InvestigateEventDto {
  @ApiProperty({ enum: ['open', 'investigating', 'resolved', 'false_positive'] })
  @IsIn(['open', 'investigating', 'resolved', 'false_positive'])
  investigationStatus!: InvestigationStatus;

  @ApiPropertyOptional()
  @IsOptional()
  @IsString()
  investigationNotes?: string;
}

export class SuspendUserDto {
  @ApiProperty({ example: 'Suspected compromised credentials from unfamiliar network' })
  @IsString()
  @IsNotEmpty()
  reason!: string;

  @ApiPropertyOptional({ description: 'Optional temporary suspension end timestamp' })
  @IsOptional()
  @IsDateString()
  expiresAt?: string;

  @ApiPropertyOptional({ description: 'Also permanently deactivate instead of temporary suspension' })
  @IsOptional()
  @IsBoolean()
  permanentDeactivate?: boolean;
}

export class AccountActionReasonDto {
  @ApiProperty({ example: 'Administrator action verified via incident ticket' })
  @IsString()
  @IsNotEmpty()
  reason!: string;
}
