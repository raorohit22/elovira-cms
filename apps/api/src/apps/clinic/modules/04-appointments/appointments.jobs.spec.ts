/**
 * @fileoverview Background Job Scheduling & Asynchronous Tasks Integration Test
 * @module apps/clinic/modules/04-appointments/appointments.jobs.spec
 * @description
 * Verifies asynchronous background queue dispatching via core JobQueueService:
 * Appointment notifications, midnight queue resets, and recall follow-ups.
 */

import { Test, TestingModule } from '@nestjs/testing';
import { JobQueueService } from '../../../../modules/jobs/job-queue.service';
import { AppointmentsService } from './appointments.service';
import { QueueService } from '../05-queue/queue.service';
import { FollowUpService } from '../23-follow-up/follow-up.service';
import { NumberingService } from '../../../../modules/numbering/numbering.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';

describe('Clinic Background Job Queue Integration', () => {
  let jobQueueService: JobQueueService;
  let appointmentsService: AppointmentsService;
  let queueService: QueueService;
  let followUpService: FollowUpService;
  let numberingService: NumberingService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClinicMemoryStore,
        JobQueueService,
        NumberingService,
        AppointmentsService,
        QueueService,
        FollowUpService,
      ],
    }).compile();

    jobQueueService = module.get<JobQueueService>(JobQueueService);
    appointmentsService = module.get<AppointmentsService>(AppointmentsService);
    queueService = module.get<QueueService>(QueueService);
    followUpService = module.get<FollowUpService>(FollowUpService);
    numberingService = module.get<NumberingService>(NumberingService);
  });

  afterEach(() => {
    jobQueueService.onModuleDestroy();
  });

  it('should automatically enqueue an appointment reminder job in notifications bucket', async () => {
    const tenantId = 'tenant_clinic_jobs_1';
    const enqueueSpy = jest.spyOn(jobQueueService, 'enqueue');

    const appt = await appointmentsService.createAppointment(tenantId, {
      patientId: 'pat_job_1',
      practitionerId: 'prac_job_1',
      startTime: '2026-10-25T09:00:00Z',
    });

    expect(enqueueSpy).toHaveBeenCalledWith(
      'clinic.appointment.reminder',
      expect.objectContaining({
        tenantId,
        appointmentId: appt.id,
        appointmentNumber: appt.appointmentNumber,
        patientId: 'pat_job_1',
      }),
      expect.objectContaining({ priority: 1, attempts: 3 }),
      'notifications',
    );
  });

  it('should enqueue a maintenance job for reception queue midnight reset', async () => {
    const tenantId = 'tenant_clinic_jobs_2';
    const enqueueSpy = jest.spyOn(jobQueueService, 'enqueue');

    const jobId = await queueService.scheduleMidnightQueueReset(tenantId);
    expect(jobId).toBeDefined();

    expect(enqueueSpy).toHaveBeenCalledWith(
      'clinic.queue.midnight_reset',
      expect.objectContaining({ tenantId }),
      expect.objectContaining({ priority: 9 }),
      'maintenance',
    );
  });

  it('should enqueue follow-up recall reminder upon post-consultation scheduling', async () => {
    const tenantId = 'tenant_clinic_jobs_3';
    const enqueueSpy = jest.spyOn(jobQueueService, 'enqueue');

    const followUp = await followUpService.createFollowUp(tenantId, 'enc_job_99', {
      targetDate: '2026-11-01',
      reason: 'Post-operative wound inspection',
    });

    expect(enqueueSpy).toHaveBeenCalledWith(
      'clinic.followup.due_reminder',
      expect.objectContaining({
        tenantId,
        followUpId: followUp.id,
        targetDate: '2026-11-01',
        reason: 'Post-operative wound inspection',
      }),
      expect.objectContaining({ priority: 5, attempts: 3 }),
      'notifications',
    );
  });
});
