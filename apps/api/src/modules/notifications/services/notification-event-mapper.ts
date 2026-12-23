/**
 * @fileoverview PHI-Safe Domain Event to Notification Mapper
 * @module modules/notifications/services/notification-event-mapper
 */

import type {
  NotificationActionMetadata,
  NotificationCategory,
  NotificationEventRuleRecord,
  NotificationPriority,
} from '@elovira/contracts';
import type { PlatformEvent } from '../../events/event-bus.service';
import { buildPhiMinimizedSummary } from './notifications.mapper';

export interface MappedEventNotification {
  eventKey: string;
  category: NotificationCategory;
  priority: NotificationPriority;
  sourceModule: string;
  branchId?: string;
  entityType?: string;
  entityId?: string;
  entityReference?: string;
  title: string;
  body: string;
  explicitUserIds: string[];
  practitionerIds: string[];
  patientIds: string[];
  roleCodesOrIds: string[];
  requiredAnyPermissions?: string[];
  excludeActor: boolean;
  actionMetadata: NotificationActionMetadata;
  metadata: Record<string, unknown>;
}

const str = (val: unknown): string | undefined => (val ? String(val) : undefined);

export function mapDomainEventToNotificationSpec(
  event: PlatformEvent<Record<string, unknown>>,
  rule?: NotificationEventRuleRecord | null,
): MappedEventNotification | null {
  const p = event.payload || {};
  const priority = (rule?.defaultPriority || 'normal') as NotificationPriority;
  const roleCodes = rule?.targetRoles || [];

  switch (event.name) {
    case 'clinic.patient.registered': {
      const ref = str(p.mrn) || str(p.patientId) || 'New Patient';
      return {
        eventKey: event.name,
        category: 'clinical',
        priority,
        sourceModule: 'patients',
        branchId: str(p.branchId),
        entityType: 'patient',
        entityId: str(p.patientId),
        entityReference: ref,
        title: 'New Patient Registered',
        body: buildPhiMinimizedSummary({ summary: `Patient record ${ref} has been registered.` }),
        explicitUserIds: [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'Open Patients',
            route: '/clinic/patients',
            entityType: 'patient',
            entityId: str(p.patientId),
            requiredPermissions: ['clinic:patients:read'],
          },
        },
        metadata: { mrn: p.mrn, branchId: p.branchId },
      };
    }

    case 'clinic.appointment.created':
    case 'clinic.appointment.rescheduled':
    case 'clinic.appointment.cancelled': {
      const apptNum = str(p.appointmentNumber) || str(p.appointmentId) || 'Appointment';
      const patRef = str(p.patientRef) || str(p.patientId) || 'Patient';
      const actionLabel =
        event.name === 'clinic.appointment.cancelled'
          ? 'Cancelled'
          : event.name === 'clinic.appointment.rescheduled'
            ? 'Updated'
            : 'Assigned';
      const derivedPrio: NotificationPriority =
        event.name === 'clinic.appointment.created' ? priority : rule?.defaultPriority || 'high';
      return {
        eventKey: event.name,
        category: 'appointments',
        priority: derivedPrio,
        sourceModule: 'appointments',
        branchId: str(p.branchId),
        entityType: 'appointment',
        entityId: str(p.appointmentId),
        entityReference: apptNum,
        title: `Appointment ${actionLabel}: ${apptNum}`,
        body: buildPhiMinimizedSummary({
          summary: `Appointment ${apptNum} for patient ${patRef} was ${actionLabel.toLowerCase()}.`,
        }),
        explicitUserIds: [],
        practitionerIds: str(p.practitionerId) ? [String(p.practitionerId)] : [],
        patientIds: str(p.patientId) ? [String(p.patientId)] : [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'View Appointments',
            route: '/doctors-appointments',
            entityType: 'appointment',
            entityId: str(p.appointmentId),
            requiredPermissions: ['clinic:appointments:read'],
          },
          secondaryActions: [
            {
              label: 'Front Desk Schedule',
              route: '/receptionist-appointments',
              requiredPermissions: ['clinic:appointments:read'],
            },
          ],
        },
        metadata: { appointmentNumber: apptNum, startTime: p.startTime, status: p.status },
      };
    }

    case 'clinic.queue.checked_in': {
      const token = str(p.tokenNumber) || 'Token';
      const patRef = str(p.patientId) || 'Patient';
      return {
        eventKey: event.name,
        category: 'appointments',
        priority: String(p.priority || '').toUpperCase() === 'URGENT' ? 'high' : priority,
        sourceModule: 'queue',
        branchId: str(p.branchId),
        entityType: 'queue_token',
        entityId: str(p.queueId),
        entityReference: token,
        title: `Patient Checked In (${token})`,
        body: buildPhiMinimizedSummary({
          summary: `Queue token ${token} checked in for ${patRef}.`,
        }),
        explicitUserIds: [],
        practitionerIds: str(p.practitionerId) ? [String(p.practitionerId)] : [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'Open Live Queue',
            route: '/nurse-queue-live',
            requiredPermissions: ['clinic:queue:read'],
          },
        },
        metadata: { tokenNumber: token, priority: p.priority },
      };
    }

    case 'clinic.vitals.critical': {
      const patRef = str(p.patientRef) || str(p.patientId) || 'Patient';
      const indicators = Array.isArray(p.indicators) ? (p.indicators as string[]).join(', ') : 'Abnormal reading';
      return {
        eventKey: event.name,
        category: 'clinical',
        priority: 'critical',
        sourceModule: 'vitals',
        branchId: str(p.branchId),
        entityType: 'critical_alert',
        entityId: str(p.alertId) || str(p.observationId),
        entityReference: patRef,
        title: `Critical Vitals Alert (${patRef})`,
        body: buildPhiMinimizedSummary({
          summary: `Critical vitals threshold flagged for patient ${patRef} (${indicators}). Review in Critical Alerts.`,
        }),
        explicitUserIds: [],
        practitionerIds: str(p.practitionerId) ? [String(p.practitionerId)] : [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: false,
        actionMetadata: {
          primaryAction: {
            label: 'Review Critical Alerts',
            route: '/nurse-critical-alerts',
            requiredPermissions: ['clinic:vitals:read'],
          },
        },
        metadata: { observationId: p.observationId, indicators },
      };
    }

    case 'clinic.encounter.finalized': {
      const encRef = str(p.encounterNumber) || str(p.encounterId) || 'Encounter';
      return {
        eventKey: event.name,
        category: 'clinical',
        priority,
        sourceModule: 'encounters',
        branchId: str(p.branchId),
        entityType: 'encounter',
        entityId: str(p.encounterId),
        entityReference: encRef,
        title: `Encounter Finalized (${encRef})`,
        body: `Clinical encounter ${encRef} is finalized and ready for billing checkout.`,
        explicitUserIds: [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'View Invoices',
            route: '/invoices',
            requiredPermissions: ['clinic:invoices:read'],
          },
        },
        metadata: { encounterId: p.encounterId },
      };
    }

    case 'clinic.prescription.issued': {
      const rxRef = str(p.prescriptionNumber) || str(p.prescriptionId) || 'Prescription';
      const patRef = str(p.patientId) || 'Patient';
      return {
        eventKey: event.name,
        category: 'clinical',
        priority: rule?.defaultPriority || 'high',
        sourceModule: 'prescriptions',
        branchId: str(p.branchId),
        entityType: 'prescription',
        entityId: str(p.prescriptionId),
        entityReference: rxRef,
        title: `New Prescription Issued (${rxRef})`,
        body: `Prescription ${rxRef} issued for patient ${patRef} and awaiting pharmacy review.`,
        explicitUserIds: [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'Open Pharmacy Orders',
            route: '/pharmacist-orders',
            requiredPermissions: ['clinic:pharmacy:read'],
          },
        },
        metadata: { prescriptionId: p.prescriptionId },
      };
    }

    case 'clinic.lab_order.created':
    case 'clinic.lab_result.available': {
      const isResult = event.name === 'clinic.lab_result.available';
      const isCritical = Boolean(p.isCritical);
      const ordRef = str(p.orderNumber) || str(p.orderId) || 'Lab Order';
      const patRef = str(p.patientId) || 'Patient';
      return {
        eventKey: event.name,
        category: 'clinical',
        priority: isCritical ? 'critical' : isResult ? rule?.defaultPriority || 'high' : priority,
        sourceModule: 'laboratory',
        branchId: str(p.branchId),
        entityType: 'lab_order',
        entityId: str(p.orderId),
        entityReference: ordRef,
        title: isCritical
          ? `Critical Lab Result Flagged (${ordRef})`
          : isResult
            ? `Lab Result Available (${ordRef})`
            : `New Lab Order (${ordRef})`,
        body: isResult
          ? `New diagnostic lab result is available for patient ${patRef} (Order ${ordRef}).`
          : `New diagnostic lab order ${ordRef} created for patient ${patRef}.`,
        explicitUserIds: [],
        practitionerIds: isResult && str(p.practitionerId) ? [String(p.practitionerId)] : [],
        patientIds: isResult && !isCritical && str(p.patientId) ? [String(p.patientId)] : [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: isResult ? 'View Lab Reports' : 'View Lab Queue',
            route: isResult ? '/clinical/lab-reports' : '/clinical/lab-tests',
            requiredPermissions: ['clinic:lab:read'],
          },
        },
        metadata: { orderId: p.orderId, isCritical },
      };
    }

    case 'clinic.radiology_report.ready': {
      const ordRef = str(p.orderNumber) || str(p.orderId) || 'Imaging Order';
      const patRef = str(p.patientId) || 'Patient';
      return {
        eventKey: event.name,
        category: 'clinical',
        priority: rule?.defaultPriority || 'high',
        sourceModule: 'radiology',
        branchId: str(p.branchId),
        entityType: 'radiology_order',
        entityId: str(p.orderId),
        entityReference: ordRef,
        title: `Radiology Report Ready (${ordRef})`,
        body: `Radiology report for patient ${patRef} (${ordRef}) is now available.`,
        explicitUserIds: [],
        practitionerIds: str(p.practitionerId) ? [String(p.practitionerId)] : [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'Open Radiology',
            route: '/clinical/imaging-radiology',
            requiredPermissions: ['clinic:radiology:read'],
          },
        },
        metadata: { orderId: p.orderId },
      };
    }

    case 'clinic.invoice.created':
    case 'clinic.invoice.paid': {
      const isPaid = event.name === 'clinic.invoice.paid';
      const invRef = str(p.invoiceNumber) || str(p.invoiceId) || 'Invoice';
      const amount = p.amount !== undefined ? String(p.amount) : undefined;
      return {
        eventKey: event.name,
        category: 'finance',
        priority,
        sourceModule: 'billing',
        branchId: str(p.branchId),
        entityType: 'invoice',
        entityId: str(p.invoiceId),
        entityReference: invRef,
        title: isPaid ? `Payment Received (${invRef})` : `Invoice Generated (${invRef})`,
        body: isPaid
          ? `Payment settled for invoice ${invRef}${amount ? ` (${amount})` : ''}.`
          : `New invoice ${invRef} has been generated${amount ? ` for ${amount}` : ''}.`,
        explicitUserIds: [],
        practitionerIds: [],
        patientIds: str(p.patientId) ? [String(p.patientId)] : [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: isPaid ? 'View Payments' : 'View Invoices',
            route: isPaid ? '/finance-accounts/payments' : '/invoices',
            requiredPermissions: ['clinic:invoices:read'],
          },
        },
        metadata: { invoiceId: p.invoiceId, amount: p.amount },
      };
    }

    case 'clinic.leave.status_changed': {
      const leaveId = str(p.leaveId) || 'Leave Request';
      const status = str(p.status) || 'Updated';
      return {
        eventKey: event.name,
        category: 'administration',
        priority,
        sourceModule: 'hrm',
        entityType: 'leave',
        entityId: str(p.leaveId),
        entityReference: leaveId,
        title: `Leave Request ${status}`,
        body: `Leave request ${leaveId} status is now ${status}.`,
        explicitUserIds: str(p.employeeUserId) ? [String(p.employeeUserId)] : [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: status.toLowerCase() === 'pending' ? roleCodes : [],
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'Manage Leaves',
            route: '/hrm/leaves',
            requiredPermissions: ['clinic:staff:read'],
          },
        },
        metadata: { leaveId, status },
      };
    }

    case 'iam.role.assigned': {
      const targetUserId = str(p.targetUserId);
      const roleName = str(p.roleName) || str(p.roleId) || 'Updated Role';
      return {
        eventKey: event.name,
        category: 'administration',
        priority: rule?.defaultPriority || 'high',
        sourceModule: 'iam',
        entityType: 'user',
        entityId: targetUserId,
        entityReference: roleName,
        title: `Access Role Updated (${roleName})`,
        body: `Role assignment updated (${roleName}) within your organization.`,
        explicitUserIds: targetUserId ? [targetUserId] : [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: [],
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'View My Profile',
            route: '/profile',
          },
        },
        metadata: { targetUserId, roleId: p.roleId },
      };
    }

    case 'security.alert.triggered': {
      const actionType = str(p.eventType) || 'Security Alert';
      const ref = str(p.targetUserId) || str(p.ipAddress) || str(p.ruleId) || 'Security';
      return {
        eventKey: event.name,
        category: 'system',
        priority: 'critical',
        sourceModule: 'security',
        branchId: str(p.branchId),
        entityType: 'security_event',
        entityId: str(p.entityId) || str(p.ruleId),
        entityReference: ref,
        title: `Security Alert: ${actionType}`,
        body: buildPhiMinimizedSummary({
          summary: String(p.summary || `Security action triggered (${actionType}) on ${ref}.`),
        }),
        explicitUserIds: str(p.notifyUserId) ? [String(p.notifyUserId)] : [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: false,
        actionMetadata: {
          primaryAction: {
            label: 'Open Security Center',
            route: '/security/suspicious-activity',
            requiredPermissions: ['security:read'],
          },
        },
        metadata: { eventType: actionType },
      };
    }

    case 'collaboration.mention.created': {
      const mentions = Array.isArray(p.mentions) ? (p.mentions as string[]) : [];
      if (mentions.length === 0) return null;
      const recordRef = `${str(p.recordType) || 'Record'} ${str(p.recordId) || ''}`.trim();
      return {
        eventKey: event.name,
        category: 'communication',
        priority: rule?.defaultPriority || 'high',
        sourceModule: 'collaboration',
        entityType: str(p.recordType),
        entityId: str(p.recordId),
        entityReference: recordRef,
        title: `Mentioned on ${recordRef}`,
        body: buildPhiMinimizedSummary({
          summary: String(p.preview || `You were @mentioned in a comment on ${recordRef}.`),
        }),
        explicitUserIds: mentions,
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: [],
        excludeActor: true,
        actionMetadata: {
          isMention: true,
          mentionUserIds: mentions,
          primaryAction: {
            label: 'View Notification',
            route: '/notifications',
          },
        },
        metadata: { commentId: p.commentId, recordType: p.recordType, recordId: p.recordId },
      };
    }

    case 'workspace.message.received': {
      const recipientId = str(p.recipientId);
      if (!recipientId) return null;
      return {
        eventKey: event.name,
        category: 'communication',
        priority,
        sourceModule: 'messages',
        entityType: 'message',
        entityId: str(p.messageId),
        entityReference: str(p.senderName) || 'Staff Message',
        title: `New Message from ${str(p.senderName) || 'Colleague'}`,
        body: buildPhiMinimizedSummary({ summary: String(p.preview || 'You received a new staff message.') }),
        explicitUserIds: [recipientId],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: [],
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'Open Messages',
            route: '/applications/chat',
            requiredPermissions: ['clinic:dashboard:read'],
          },
        },
        metadata: { threadId: p.threadId, senderId: p.senderId },
      };
    }

    case 'workspace.announcement.published': {
      const title = str(p.title) || 'Clinic Announcement';
      return {
        eventKey: event.name,
        category: 'communication',
        priority,
        sourceModule: 'announcements',
        entityType: 'announcement',
        entityId: str(p.announcementId),
        entityReference: title,
        title: `Announcement: ${title}`,
        body: buildPhiMinimizedSummary({ summary: String(p.summary || title) }),
        explicitUserIds: [],
        practitionerIds: [],
        patientIds: [],
        roleCodesOrIds: roleCodes,
        excludeActor: true,
        actionMetadata: {
          primaryAction: {
            label: 'View Announcements',
            route: '/announcements',
            requiredPermissions: ['clinic:dashboard:read'],
          },
        },
        metadata: { announcementId: p.announcementId },
      };
    }

    default:
      return null;
  }
}
