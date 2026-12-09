/**
 * @fileoverview Hooks barrel export
 * @module lib/hooks
 * @description Central re-export of all React Query hooks for clean imports.
 *
 * @example
 * import { usePatients, useAppointments, useAuthStore } from '@/lib/hooks';
 */

// ── Clinical modules ────────────────────────────────────────────────────────
export * from './use-patients';
export * from './use-appointments';
export * from './use-doctors';
export * from './use-doctor-portal';
export * from './use-pharmacy';
export * from './use-laboratory';
export * from './use-billing';
export * from './use-vitals';
export * from './use-ehr';

// ── Operational modules ─────────────────────────────────────────────────────
export * from './use-queue';
export * from './use-departments';
export * from './use-staff';
export * from './use-hrm';
export * from './use-inventory';
export * from './use-finance';

// ── Dashboard & system ──────────────────────────────────────────────────────
export * from './use-dashboard';
export * from './use-dashboard-stats';
export * from './use-settings';
export * from './use-users';
export * from './use-workspace';
export * from './use-geographic';
export * from './use-iam-profile';
export * from './use-notifications-live';
export * from './use-cms-support';
