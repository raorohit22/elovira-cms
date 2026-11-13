/**
 * @fileoverview Privacy, Data Governance & Compliance Service (Module 27)
 * @module modules/governance/governance.service
 * @description
 * Implements enterprise data protection, compliance workflows, and privacy automation:
 * - Granular consent tracking and withdrawal audits
 * - Subject Access Request (SAR) lifecycle management (Export, Erasure / Right-to-be-forgotten)
 * - PII masking & automated field-level redaction algorithms (email, phone, hash)
 * - Multi-tenant regulatory boundary protection
 *
 * @enterprise-standard MNC Enterprise Data Privacy & Regulatory Compliance Standard
 */

import { Injectable, Logger, NotFoundException, Optional } from '@nestjs/common';
import { DatabaseService } from '../../infrastructure/database/database.service';
import * as crypto from 'crypto';
import {
  ConsentRecord,
  SubjectAccessRequestRecord,
  FieldClassificationPolicy,
  DataClassificationTier,
} from './governance.types';
import { RecordConsentDto } from './dtos/record-consent.dto';
import { CreateSarDto } from './dtos/create-sar.dto';

@Injectable()
export class GovernanceService {
  private readonly logger = new Logger(GovernanceService.name);

  constructor(@Optional() private readonly dbService?: DatabaseService) {}

  // tenantId -> Map<consentId, ConsentRecord>
  private readonly consents = new Map<string, Map<string, ConsentRecord>>();
  // tenantId -> Map<sarId, SubjectAccessRequestRecord>
  private readonly sars = new Map<string, Map<string, SubjectAccessRequestRecord>>();
  // tenantId -> FieldClassificationPolicy[]
  private readonly policies = new Map<string, FieldClassificationPolicy[]>();

  /**
   * Records or updates a user consent decision.
   *
   * @param tenantId - Calling tenant domain scope.
   * @param dto - Consent decision parameters.
   */
  async recordConsent(tenantId: string, dto: RecordConsentDto): Promise<ConsentRecord> {
    let tenantConsents = this.consents.get(tenantId);
    if (!tenantConsents) {
      tenantConsents = new Map();
      this.consents.set(tenantId, tenantConsents);
    }

    const consent: ConsentRecord = {
      id: `cns_${crypto.randomBytes(8).toString('hex')}`,
      userId: dto.userId,
      purpose: dto.purpose,
      isGranted: dto.isGranted,
      ipAddress: dto.ipAddress,
      grantedAt: dto.isGranted ? new Date() : new Date(),
      withdrawnAt: dto.isGranted ? undefined : new Date(),
      tenantId,
    };

    tenantConsents.set(consent.id, consent);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO consent_records (id, user_id, purpose, is_granted, ip_address, granted_at, withdrawn_at, tenant_id)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO UPDATE
           SET is_granted = EXCLUDED.is_granted, withdrawn_at = EXCLUDED.withdrawn_at`,
          [consent.id, consent.userId, consent.purpose, consent.isGranted, consent.ipAddress || null, consent.grantedAt, consent.withdrawnAt || null, tenantId],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[GovernanceService] DB consent write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[GovernanceService] Recorded consent '${consent.purpose}' for user ${dto.userId}: granted=${dto.isGranted} (Tenant: ${tenantId})`);
    return consent;
  }

  /**
   * Retrieves the latest active consent statuses for a specific user.
   */
  async getUserConsents(tenantId: string, userId: string): Promise<ConsentRecord[]> {
    const tenantConsents = this.consents.get(tenantId);
    if (!tenantConsents) return [];

    return Array.from(tenantConsents.values()).filter((c) => c.userId === userId);
  }

  /**
   * Registers a formal Subject Access Request (GDPR / CCPA data export or erasure).
   *
   * @param tenantId - Tenant scope.
   * @param dto - Request parameters.
   */
  async createSubjectAccessRequest(
    tenantId: string,
    dto: CreateSarDto,
  ): Promise<SubjectAccessRequestRecord> {
    let tenantSars = this.sars.get(tenantId);
    if (!tenantSars) {
      tenantSars = new Map();
      this.sars.set(tenantId, tenantSars);
    }

    const sar: SubjectAccessRequestRecord = {
      id: `sar_${crypto.randomBytes(8).toString('hex')}`,
      userId: dto.userId,
      requestType: dto.requestType,
      status: 'pending',
      notes: dto.notes,
      tenantId,
      createdAt: new Date(),
    };

    tenantSars.set(sar.id, sar);

    if (this.dbService?.getPool?.()) {
      try {
        await this.dbService.query(
          `INSERT INTO subject_access_requests (id, user_id, request_type, status, notes, tenant_id, created_at, completed_at)
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
           ON CONFLICT (id) DO NOTHING`,
          [sar.id, sar.userId, sar.requestType, sar.status, sar.notes || null, tenantId, sar.createdAt, sar.completedAt || null],
          tenantId,
        );
      } catch (err) {
        this.logger.warn(`[GovernanceService] DB SAR write error: ${(err as Error).message}`);
      }
    }
    this.logger.log(`[GovernanceService] Logged SAR ${sar.id} (${sar.requestType}) for user ${dto.userId} in tenant: ${tenantId}`);
    return sar;
  }

  /**
   * Updates the progress status of a Subject Access Request.
   */
  async updateSarStatus(
    tenantId: string,
    sarId: string,
    status: 'pending' | 'processing' | 'completed' | 'rejected',
  ): Promise<SubjectAccessRequestRecord> {
    const tenantSars = this.sars.get(tenantId);
    const sar = tenantSars ? tenantSars.get(sarId) : null;

    if (!sar) {
      throw new NotFoundException(`Subject Access Request '${sarId}' not found for tenant '${tenantId}'`);
    }

    sar.status = status;
    if (status === 'completed' || status === 'rejected') {
      sar.completedAt = new Date();
    }

    this.logger.log(`[GovernanceService] Updated SAR ${sarId} status to '${status}'`);
    return sar;
  }

  /**
   * Masks or anonymizes a data object according to privacy classification policies.
   *
   * @param record - Raw data record.
   * @param maskingRules - Map of field name to masking method.
   */
  anonymizeRecord(
    record: Record<string, unknown>,
    maskingRules: Record<string, 'email' | 'phone' | 'full' | 'hash'>,
  ): Record<string, unknown> {
    const sanitized = { ...record };

    for (const [field, method] of Object.entries(maskingRules)) {
      const val = sanitized[field];
      if (val === undefined || val === null) continue;

      const strVal = String(val);
      switch (method) {
        case 'email':
          const [name, domain] = strVal.split('@');
          if (domain) {
            const maskedName = name.length > 2 ? `${name[0]}***${name[name.length - 1]}` : '***';
            sanitized[field] = `${maskedName}@${domain}`;
          } else {
            sanitized[field] = '***@***.com';
          }
          break;

        case 'phone':
          sanitized[field] = strVal.length > 4 ? `***-***-${strVal.slice(-4)}` : '***-***-****';
          break;

        case 'hash':
          sanitized[field] = crypto.createHash('sha256').update(strVal).digest('hex').substring(0, 16);
          break;

        case 'full':
        default:
          sanitized[field] = '***REDACTED***';
          break;
      }
    }

    return sanitized;
  }
}
