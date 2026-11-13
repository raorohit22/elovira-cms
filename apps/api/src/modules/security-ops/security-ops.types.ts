/**
 * @fileoverview Security Operations, Rate Limiting & Threat Detection Types (Module 37)
 * @module modules/security-ops/security-ops.types
 * @description
 * Defines data structures and alert thresholds for enterprise SecOps:
 * - Dynamic IP blocklisting and allowlisting with TTL expiration
 * - Multi-tiered threat telemetry (low, medium, high, critical)
 * - Brute-force anomaly detection and security incident resolution
 *
 * @enterprise-standard MNC Enterprise Security Operations Center (SOC) Architecture
 */

export type SecurityThreatLevel = 'low' | 'medium' | 'high' | 'critical';
export type IpRuleAction = 'block' | 'allow';

export interface IpRuleRecord {
  id: string;
  ipAddress: string;
  action: IpRuleAction;
  reason: string;
  expiresAt?: Date;
  tenantId: string;
  createdAt: Date;
}

export interface SecurityAlertRecord {
  id: string;
  threatLevel: SecurityThreatLevel;
  eventType: string; // e.g. 'BRUTE_FORCE_LOGIN', 'CREDENTIAL_STUFFING', 'TOKEN_TAMPERING'
  sourceIp?: string;
  userId?: string;
  description: string;
  isResolved: boolean;
  resolvedAt?: Date;
  tenantId: string;
  createdAt: Date;
}
