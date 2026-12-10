/**
 * @fileoverview Patient Consent & Regulatory Directives Service (Module 27)
 * @module apps/clinic/modules/27-consent/consent.service
 * @description
 * Manages clinical treatment authorizations, telehealth consents, and data sharing directives.
 * Synchronizes with the core platform GovernanceService for regulatory GDPR/HIPAA compliance.
 *
 * @enterprise-standard Clean Architecture / Privacy & Consent Compliance Standard
 */

import { Injectable, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { RequestContext } from '../../../../common/context/request-context';
import { assertPatientOwnershipOrStaff } from '../../shared/patient-ownership.helper';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { GovernanceService } from '../../../../modules/governance/governance.service';
import { PatientConsentRecord } from '../../clinic.types';
import { RecordPatientConsentDto } from '../../dtos/clinic.dtos';

@Injectable()
export class ConsentService {
  private readonly logger = new Logger(ConsentService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly governance?: GovernanceService,
  ) {}

  /**
   * Records a patient consent directive and syncs to core platform GovernanceService for privacy compliance.
   */
  async recordConsent(
    tenantId: string,
    patientId: string,
    dto: RecordPatientConsentDto,
    ipAddress?: string,
  ): Promise<PatientConsentRecord> {
    const user = RequestContext.getUser();
    const authorizedPatientId = await assertPatientOwnershipOrStaff(
      user,
      tenantId,
      patientId,
      ['clinic:patients:write'],
      this.repository,
    );
    const id = `cns_${crypto.randomBytes(8).toString('hex')}`;
    const record: PatientConsentRecord = {
      id,
      tenantId,
      patientId: authorizedPatientId,
      consentType: dto.consentType.trim(),
      granted: dto.granted !== false,
      ipAddress: ipAddress || '127.0.0.1',
      notes: dto.notes?.trim(),
      validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // 1. Clinical persistence in cln_patient_consents or memory
    if (this.repository) {
      await this.repository.createPatientConsent(record);
    } else if (this.memory) {
      this.memory.consents.set(id, record);
    }

    // 2. Delegate regulatory compliance tracking to core GovernanceService
    if (this.governance) {
      this.logger.log(`[ConsentService] Synchronizing consent with core GovernanceService (Patient: ${patientId}, Purpose: ${record.consentType})`);
      await this.governance.recordConsent(tenantId, {
        userId: patientId,
        purpose: record.consentType,
        isGranted: record.granted,
        ipAddress: record.ipAddress,
      });
    }

    this.logger.log(`[ConsentService] Recorded patient consent ${record.consentType} (Granted: ${record.granted}) for patient ${patientId}`);
    return record;
  }

  /**
   * Lists all consent directives for a patient.
   */
  async listConsents(tenantId: string, patientId: string): Promise<PatientConsentRecord[]> {
    const user = RequestContext.getUser();
    const authorizedPatientId = await assertPatientOwnershipOrStaff(
      user,
      tenantId,
      patientId,
      ['clinic:patients:read'],
      this.repository,
    );
    if (this.repository) {
      return this.repository.listConsentsForPatient(tenantId, authorizedPatientId);
    }
    if (this.memory) {
      return Array.from(this.memory.consents.values()).filter(
        (c) => c.tenantId === tenantId && c.patientId === authorizedPatientId,
      );
    }
    return [];
  }
}
