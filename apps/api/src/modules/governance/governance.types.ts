/**
 * @fileoverview Privacy, Data Governance & Compliance Types (Module 27)
 * @module modules/governance/governance.types
 * @description
 * Defines data structures and regulatory contracts for GDPR / CCPA compliance:
 * - Data classification tiers (public, internal, confidential, restricted_pii)
 * - User consent records and withdrawal audits
 * - Subject Access Requests (SAR - data export & erasure)
 * - Field-level automated anonymization and masking
 *
 * @enterprise-standard MNC Enterprise Data Privacy & Regulatory Compliance Standard
 */

export type DataClassificationTier = 'public' | 'internal' | 'confidential' | 'restricted_pii';
export type SarType = 'export_data' | 'erasure_request';
export type SarStatus = 'pending' | 'processing' | 'completed' | 'rejected';

export interface ConsentRecord {
  id: string;
  userId: string;
  purpose: string; // e.g. 'marketing_emails', 'analytics_tracking', 'data_sharing'
  isGranted: boolean;
  ipAddress?: string;
  grantedAt: Date;
  withdrawnAt?: Date;
  tenantId: string;
}

export interface SubjectAccessRequestRecord {
  id: string;
  userId: string;
  requestType: SarType;
  status: SarStatus;
  notes?: string;
  tenantId: string;
  createdAt: Date;
  completedAt?: Date;
}

export interface FieldClassificationPolicy {
  entityType: string;
  field: string;
  classification: DataClassificationTier;
  maskingPattern?: 'email' | 'phone' | 'full' | 'hash';
}
