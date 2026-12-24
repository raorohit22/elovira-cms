import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { Injectable, NotFoundException, Optional, Logger } from '@nestjs/common';
import * as crypto from 'crypto';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { QueueEntryRecord } from '../../clinic.types';
import { CheckInQueueDto } from '../../dtos/clinic.dtos';
import { JobQueueService } from '../../../../modules/jobs/job-queue.service';
import { EventBusService } from '../../../../modules/events/event-bus.service';

@Injectable()
export class QueueService {
  private readonly logger = new Logger(QueueService.name);
  private readonly memoryQueue = new Map<string, QueueEntryRecord>();

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly jobQueue?: JobQueueService,
    @Optional() private readonly eventBus?: EventBusService,
  ) {}

  async checkInToQueue(tenantId: string, dto: CheckInQueueDto): Promise<QueueEntryRecord> {
    let branchId = dto.branchId || 'branch_main';
    let token = 'A-001';
    if (this.repository) {
      branchId = await this.repository.ensureBranch(tenantId, branchId);
      token = await this.repository.getNextTokenNumber(tenantId, branchId);
    } else {
      const count = Array.from((this.memory ? this.memory.queue : this.memoryQueue).values()).filter((q) => q.tenantId === tenantId).length + 1;
      token = `A-${String(count).padStart(3, '0')}`;
    }

    const id = `q_${crypto.randomBytes(8).toString('hex')}`;
    const record: QueueEntryRecord = {
      id,
      tenantId,
      tokenNumber: token,
      appointmentId: dto.appointmentId,
      patientId: dto.patientId,
      practitionerId: dto.practitionerId,
      branchId,
      status: 'WAITING',
      priority: dto.priority || 'NORMAL',
      checkInTime: new Date(),
      roomNumber: dto.roomNumber || 'Room 1',
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (this.repository) {
      await this.repository.createQueueEntry(record);
    } else {
      (this.memory ? this.memory.queue : this.memoryQueue).set(id, record);
    }

    this.eventBus?.publish(
      'clinic.queue.checked_in',
      {
        queueId: record.id,
        tokenNumber: record.tokenNumber,
        patientId: record.patientId,
        practitionerId: record.practitionerId,
        branchId: record.branchId,
        priority: record.priority,
      },
      tenantId,
    ).catch((err) => this.logger.warn(`[QueueService] EventBus publish failed: ${err.message}`));

    this.logger.log(`[QueueService] Checked in patient ${record.patientId} with token ${record.tokenNumber}`);
    return record;
  }

  private async transitionQueueStatus(
    tenantId: string,
    queueId: string,
    status: 'CALLED' | 'IN_CONSULTATION' | 'COMPLETED' | 'SKIPPED' | 'CANCELLED',
  ): Promise<boolean> {
    if (this.repository) {
      const ok = await this.repository.updateQueueStatus(tenantId, queueId, status);
      if (!ok) {
        throw new NotFoundException(`Queue entry '${queueId}' not found`);
      }
      return true;
    }
    const q = (this.memory ? this.memory.queue : this.memoryQueue).get(queueId);
    if (!q || q.tenantId !== tenantId) {
      throw new NotFoundException(`Queue entry '${queueId}' not found`);
    }
    q.status = status;
    if (status === 'CALLED') q.calledTime = new Date();
    if (status === 'COMPLETED') q.completedTime = new Date();
    q.updatedAt = new Date();
    return true;
  }

  async callNextPatient(tenantId: string, queueId: string): Promise<boolean> {
    return this.transitionQueueStatus(tenantId, queueId, 'CALLED');
  }

  async servePatient(tenantId: string, queueId: string): Promise<boolean> {
    return this.transitionQueueStatus(tenantId, queueId, 'IN_CONSULTATION');
  }

  async skipPatient(tenantId: string, queueId: string): Promise<boolean> {
    return this.transitionQueueStatus(tenantId, queueId, 'SKIPPED');
  }

  async cancelQueueEntry(tenantId: string, queueId: string): Promise<boolean> {
    return this.transitionQueueStatus(tenantId, queueId, 'CANCELLED');
  }

  async listQueue(tenantId: string, practitionerId?: string): Promise<QueueEntryRecord[]> {
    if (this.repository) {
      return this.repository.listQueueEntries(tenantId, practitionerId);
    }
    return Array.from((this.memory ? this.memory.queue : this.memoryQueue).values()).filter(
      (q) => q.tenantId === tenantId && (!practitionerId || q.practitionerId === practitionerId),
    );
  }

  async getQueueStats(tenantId: string): Promise<{ totalWaiting: number; totalServing: number; averageWaitMinutes: number }> {
    if (this.repository) {
      return this.repository.getQueueStats(tenantId);
    }
    const qList = Array.from((this.memory ? this.memory.queue : this.memoryQueue).values()).filter(
      (q) => q.tenantId === tenantId,
    );
    return {
      totalWaiting: qList.filter((q) => q.status === 'WAITING').length,
      totalServing: qList.filter((q) => q.status === 'IN_CONSULTATION' || q.status === 'CALLED').length,
      averageWaitMinutes: 15,
    };
  }
  /**
   * Schedules midnight reception queue rollover job via JobQueueService.
   */
  async scheduleMidnightQueueReset(tenantId: string): Promise<string> {
    if (!this.jobQueue) return 'mock_job_queue_unwired';
    const job = await this.jobQueue.enqueue(
      'clinic.queue.midnight_reset',
      { tenantId, timestamp: new Date().toISOString() },
      { priority: 9 },
      'maintenance',
    );
    return job.id;
  }

  /**
   * Executes reception queue daily reset.
   */
  async executeDailyReset(tenantId: string): Promise<number> {
    const queueMap = this.memory ? this.memory.queue : this.memoryQueue;
    let resetCount = 0;
    for (const [id, q] of queueMap.entries()) {
      if (q.tenantId === tenantId && (q.status === 'CALLED' || q.status === 'COMPLETED')) {
        queueMap.delete(id);
        resetCount++;
      }
    }
    this.logger.log(`[QueueService] Cleaned up ${resetCount} completed queue entries for tenant ${tenantId}`);
    return resetCount;
  }

}
