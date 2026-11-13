import { Injectable, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { FollowUpRecord } from '../../clinic.types';
import { CreateFollowUpDto } from '../../dtos/clinic.dtos';
import { JobQueueService } from '../../../../modules/jobs/job-queue.service';

@Injectable()
export class FollowUpService {
  private readonly logger = new Logger(FollowUpService.name);
  private readonly memoryFollowUps = new Map<string, FollowUpRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly jobQueue?: JobQueueService,
  ) {}

  async createFollowUp(tenantId: string, encounterId: string, dto: CreateFollowUpDto): Promise<FollowUpRecord> {
    let patientId = 'patient_unknown';
    let practitionerId = 'practitioner_unknown';

    if (this.repository) {
      const enc = await this.repository.findEncounterById(tenantId, encounterId);
      if (enc) {
        patientId = enc.patientId;
        practitionerId = enc.practitionerId;
      }
    }

    const id = `flw_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();
    const record: FollowUpRecord = {
      id,
      tenantId,
      encounterId,
      patientId,
      practitionerId,
      targetDate: dto.targetDate,
      reason: dto.reason?.trim(),
      status: 'SCHEDULED',
      createdAt: now,
      updatedAt: now,
    };

    this.memoryFollowUps.set(id, record);

    if (this.jobQueue) {
      this.jobQueue.enqueue(
        'clinic.followup.due_reminder',
        {
          tenantId,
          followUpId: record.id,
          patientId: record.patientId,
          targetDate: record.targetDate,
          reason: record.reason,
        },
        { priority: 5, attempts: 3 },
        'notifications',
      ).catch((err) => this.logger.warn(`[FollowUpService] Failed to enqueue follow-up reminder: ${err.message}`));
    }
    this.logger.log(`[FollowUpService] Scheduled follow-up for patient ${record.patientId} on ${record.targetDate}`);
    return record;
  }
}
