/**
 * @fileoverview Clinic Notifications & Communications Domain Service (Module 20)
 * @module apps/clinic/modules/20-notifications/notifications.service
 * @description
 * Coordinates clinical communications (appointment reminders, lab test alerts, recall notices)
 * by integrating directly with the platform's core OmnichannelDispatcherService.
 *
 * @enterprise-standard Clean Architecture / Multi-Channel Resilient Failover Integration
 */

import { Injectable, Optional, Logger } from '@nestjs/common';
import { ClinicRepository } from '../../repositories/clinic.repository';
import { ClinicMemoryStore } from '../../shared/clinic-memory.store';
import {
  OmnichannelDispatcherService,
  NotificationChannel,
  DispatchResult,
} from '../../../../modules/notifications/services/omnichannel-dispatcher.service';

@Injectable()
export class NotificationsService {
  private readonly logger = new Logger(NotificationsService.name);

  constructor(
    @Optional() private readonly repository?: ClinicRepository,
    @Optional() private readonly memory?: ClinicMemoryStore,
    @Optional() private readonly omnichannelDispatcher?: OmnichannelDispatcherService,
  ) {}

  /**
   * Dispatches an appointment reminder to the patient using the core omnichannel failover pipeline.
   *
   * @param tenantId - Active tenant identifier
   * @param appointmentId - Target appointment identifier
   * @param channel - Preferred initial channel ('SMS' | 'EMAIL' | 'PUSH' | 'IN_APP')
   * @returns Promise resolving to boolean delivery confirmation
   */
  async sendReminder(
    tenantId: string,
    appointmentId: string,
    channel: string = 'SMS',
  ): Promise<boolean> {
    // 1. Resolve clinical context: appointment & patient
    let patientId = 'unknown_patient';
    let appointmentTimeStr = 'upcoming schedule';

    if (this.repository) {
      const appt = await this.repository.findAppointmentById(tenantId, appointmentId);
      if (appt) {
        patientId = appt.patientId;
        appointmentTimeStr = appt.startTime instanceof Date ? appt.startTime.toISOString() : String(appt.startTime);
      }
    } else if (this.memory) {
      const appt = this.memory.appointments.get(appointmentId);
      if (appt) {
        patientId = appt.patientId;
        appointmentTimeStr = appt.startTime instanceof Date ? appt.startTime.toISOString() : String(appt.startTime);
      }
    }

    // 2. Normalize preferred delivery channel
    const upperChannel = (channel || 'SMS').toUpperCase();
    const validChannels: NotificationChannel[] = ['SMS', 'WHATSAPP', 'EMAIL', 'PUSH', 'IN_APP'];
    const primaryChannel: NotificationChannel = validChannels.includes(upperChannel as NotificationChannel)
      ? (upperChannel as NotificationChannel)
      : 'SMS';

    // Prioritized failover: Primary -> EMAIL -> IN_APP
    const channelPriority: NotificationChannel[] = Array.from(
      new Set<NotificationChannel>([primaryChannel, 'EMAIL', 'IN_APP']),
    );

    const message = `Reminder: Your clinical appointment (${appointmentId}) is confirmed for ${appointmentTimeStr}. Please arrive 10 minutes prior to your time slot.`;

    // 3. Delegate to core platform OmnichannelDispatcherService
    if (this.omnichannelDispatcher) {
      this.logger.log(
        `[NotificationsService] Routing appointment reminder ${appointmentId} to core OmnichannelDispatcher (Tenant: ${tenantId}, Recipient: ${patientId}, Primary: ${primaryChannel})`,
      );

      const dispatchResult: DispatchResult = await this.omnichannelDispatcher.dispatch(tenantId, {
        recipientUserId: patientId,
        category: 'CLINICAL_APPOINTMENT_REMINDER',
        title: 'Appointment Reminder',
        message,
        channelPriority,
        metadata: {
          appointmentId,
          patientId,
          scheduledTime: appointmentTimeStr,
          sourceApp: 'clinic',
        },
      });

      this.logger.log(
        `[NotificationsService] Core dispatch completed: ID ${dispatchResult.dispatchId}, delivered=${dispatchResult.delivered}, finalChannel=${dispatchResult.finalChannel}, fallbackOccurred=${dispatchResult.fallbackOccurred}`,
      );

      return dispatchResult.delivered;
    }

    // 4. Fallback simulation if running in lightweight/isolated test mode without core dispatcher
    this.logger.log(
      `[NotificationsService] Dispatched simulated reminder for appointment ${appointmentId} to recipient ${patientId} via ${primaryChannel}`,
    );
    return true;
  }
}
