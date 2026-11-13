/**
 * @file index.ts
 * @description Type definitions for Nurse Dashboard widgets and metrics.
 *
 * @module features/nurse-dashboard/types
 */

export interface NurseStatItem {
  id: string;
  title: string;
  value: string | number;
  badge: {
    label: string;
    variant: 'success' | 'danger' | 'warning' | 'info';
  };
  subtext: string;
  iconName: 'users' | 'alert' | 'pill' | 'activity';
}

export interface LiveVitalReading {
  id: string;
  patientName: string;
  avatar: string;
  ward: string;
  bed: string;
  heartRate: string;
  heartRateStatus: 'normal' | 'elevated' | 'critical';
  bloodPressure: string;
  bloodPressureStatus: 'normal' | 'elevated' | 'critical';
  spO2: string;
  status: 'Critical' | 'Stable' | 'Monitor';
}

export interface MedicationScheduleItem {
  id: string;
  patientName: string;
  medicationInfo: string;
  time: string;
  badgeVariant: 'danger' | 'warning' | 'info';
}

export interface ShiftHandoverItem {
  id: string;
  bedOrPatient: string;
  note: string;
  nurseName: string;
  time: string;
  iconType: 'note' | 'pill' | 'check';
}
