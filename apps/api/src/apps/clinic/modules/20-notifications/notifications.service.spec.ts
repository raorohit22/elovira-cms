/**
 * @fileoverview Clinic Notifications & Core Omnichannel Integration Unit Test
 * @module apps/clinic/modules/20-notifications/notifications.service.spec
 */

import { Test, TestingModule } from '@nestjs/testing';
import { NotificationsService } from './notifications.service';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import { OmnichannelDispatcherService } from '../../../../modules/notifications/services/omnichannel-dispatcher.service';

describe('Clinic NotificationsService (Core Integration)', () => {
  let service: NotificationsService;
  let memoryStore: ClinicMemoryStore;
  let dispatcher: OmnichannelDispatcherService;

  const tenantId = 'tenant_clinic_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificationsService,
        ClinicMemoryStore,
        OmnichannelDispatcherService,
      ],
    }).compile();

    service = module.get<NotificationsService>(NotificationsService);
    memoryStore = module.get<ClinicMemoryStore>(ClinicMemoryStore);
    dispatcher = module.get<OmnichannelDispatcherService>(OmnichannelDispatcherService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('should delegate clinical reminder to core OmnichannelDispatcherService', async () => {
    // Seed an appointment in memory store
    const apptId = 'appt_test_001';
    memoryStore.appointments.set(apptId, {
      id: apptId,
      tenantId,
      appointmentNumber: 'APT-1001',
      patientId: 'patient_marcus_001',
      practitionerId: 'doc_soranus',
      branchId: 'branch_main',
      appointmentType: 'CONSULTATION',
      startTime: new Date('2026-10-25T10:00:00Z'),
      endTime: new Date('2026-10-25T10:30:00Z'),
      durationMinutes: 30,
      status: 'SCHEDULED',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const dispatchSpy = jest.spyOn(dispatcher, 'dispatch');

    const result = await service.sendReminder(tenantId, apptId, 'SMS');

    expect(result).toBe(true);
    expect(dispatchSpy).toHaveBeenCalledTimes(1);
    expect(dispatchSpy).toHaveBeenCalledWith(tenantId, expect.objectContaining({
      recipientUserId: 'patient_marcus_001',
      category: 'CLINICAL_APPOINTMENT_REMINDER',
      channelPriority: ['SMS', 'EMAIL', 'IN_APP'],
    }));
  });

  it('should handle non-existent appointment gracefully with fallback', async () => {
    const dispatchSpy = jest.spyOn(dispatcher, 'dispatch');

    const result = await service.sendReminder(tenantId, 'appt_non_existent', 'EMAIL');

    expect(result).toBe(true);
    expect(dispatchSpy).toHaveBeenCalledWith(tenantId, expect.objectContaining({
      recipientUserId: 'unknown_patient',
      channelPriority: ['EMAIL', 'IN_APP'],
    }));
  });
});
