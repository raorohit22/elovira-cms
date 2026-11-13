/**
 * @file index.ts
 * @description Type definitions for Receptionist Dashboard widgets and metrics.
 *
 * @module features/receptionist-dashboard/types
 */

export interface ReceptionistStatItem {
  title: string;
  value: string;
  badge: string;
  badgeColor: string;
  subtext: string;
  iconName: 'calendar' | 'user-check' | 'queue' | 'clock-alert';
}

export interface TodayAppointmentItem {
  id: string;
  patientName: string;
  patientCode: string;
  avatar: string;
  doctorName: string;
  time: string;
  status: 'Checked In' | 'Waiting' | 'Scheduled' | 'Completed';
  statusColor: string;
}

export interface LiveQueueTokenItem {
  id: string;
  token: string;
  patientName: string;
  status: 'In Progress' | 'Waiting' | 'Scheduled';
  statusColor: string;
}

export interface AppointmentRequestItem {
  id: string;
  patientName: string;
  doctorName: string;
  requestedTime: string;
  channel: 'Online' | 'Phone' | 'Walk-in';
  channelBadge: string;
}
