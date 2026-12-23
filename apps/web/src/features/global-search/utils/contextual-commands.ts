/**
 * @fileoverview Route & Record Contextual Command Generator for Command Palette
 * @module features/global-search/utils/contextual-commands
 */

import { hasAnyPermission, type PermissionSubject } from '@/lib/permissions';
import type { CommandDefinition } from '../types/global-search.types';

function canRun(user: PermissionSubject | null | undefined, perms: string[]): boolean {
  if (!user) return false;
  if (perms.length === 0) return true;
  return hasAnyPermission(perms, user);
}

/**
 * Generates contextual commands relevant to the record the user is currently viewing
 * (Patient Profile, Invoice Details, Doctor Details) strictly gated by live permissions.
 */
export function buildContextualCommands(
  pathname: string,
  search: string,
  user: PermissionSubject | null | undefined,
): CommandDefinition[] {
  if (!user) return [];
  const params = new URLSearchParams(search);
  const recordId = params.get('id') || params.get('patientId') || '';
  const commands: CommandDefinition[] = [];

  if (pathname.includes('/clinic/patients/patient-details') && recordId) {
    if (canRun(user, ['clinic:appointments:write'])) {
      commands.push({
        id: 'ctx_pat_book_appt',
        title: 'Create Appointment for Active Patient',
        subtitle: 'Schedule consultation directly pre-filled with this patient',
        group: 'contextual',
        category: 'appointments',
        executionKind: 'navigate',
        actionKey: 'ctx.patient.book_appointment',
        path: `/receptionist-new-appointment?patientId=${encodeURIComponent(recordId)}`,
        keywords: 'contextual book appointment patient schedule',
        requiredPermissions: ['clinic:appointments:write'],
      });
    }
    if (canRun(user, ['clinic:prescriptions:read'])) {
      commands.push({
        id: 'ctx_pat_prescriptions',
        title: 'View Patient Prescriptions',
        subtitle: 'Inspect prescription history for the active patient',
        group: 'contextual',
        category: 'clinical',
        executionKind: 'navigate',
        actionKey: 'ctx.patient.prescriptions',
        path: `/doctors-prescriptions?patientId=${encodeURIComponent(recordId)}`,
        keywords: 'contextual patient prescriptions rx medications',
        requiredPermissions: ['clinic:prescriptions:read'],
      });
    }
    if (canRun(user, ['clinic:invoices:read'])) {
      commands.push({
        id: 'ctx_pat_invoices',
        title: 'View Patient Invoices',
        subtitle: 'Inspect billing & payment records linked to this patient',
        group: 'contextual',
        category: 'finance',
        executionKind: 'navigate',
        actionKey: 'ctx.patient.invoices',
        path: `/invoices?q=${encodeURIComponent(recordId)}`,
        keywords: 'contextual patient invoices billing statement',
        requiredPermissions: ['clinic:invoices:read'],
      });
    }
  }

  if (pathname.includes('/invoices/invoice-details') && recordId) {
    if (canRun(user, ['clinic:invoices:write', 'clinic:finance:write'])) {
      commands.push({
        id: 'ctx_inv_payment',
        title: 'Record Payment for Active Invoice',
        subtitle: 'Open payments ledger to record settlement against this invoice',
        group: 'contextual',
        category: 'finance',
        executionKind: 'navigate',
        actionKey: 'ctx.invoice.record_payment',
        path: `/finance-accounts/payments?invoiceId=${encodeURIComponent(recordId)}`,
        keywords: 'contextual invoice record payment settle receipt',
        requiredPermissions: ['clinic:invoices:write', 'clinic:finance:write'],
      });
    }
    if (canRun(user, ['clinic:finance:read', 'clinic:invoices:read'])) {
      commands.push({
        id: 'ctx_inv_txns',
        title: 'View Invoice Transactions',
        subtitle: 'Inspect payment & refund transactions for active billing',
        group: 'contextual',
        category: 'finance',
        executionKind: 'navigate',
        actionKey: 'ctx.invoice.transactions',
        path: `/finance-accounts/transactions`,
        keywords: 'contextual invoice transactions ledger',
        requiredPermissions: ['clinic:finance:read', 'clinic:invoices:read'],
      });
    }
  }

  if (pathname.includes('/clinic/doctors/doctor-details') && recordId) {
    if (canRun(user, ['clinic:practitioners:read'])) {
      commands.push({
        id: 'ctx_doc_schedule',
        title: 'View Doctor Availability Schedule',
        subtitle: 'Open duty roster & weekly appointment slots',
        group: 'contextual',
        category: 'staff',
        executionKind: 'navigate',
        actionKey: 'ctx.doctor.schedule',
        path: `/clinic/doctors/doctor-schedule`,
        keywords: 'contextual doctor schedule slots',
        requiredPermissions: ['clinic:practitioners:read'],
      });
    }
  }

  return commands;
}
