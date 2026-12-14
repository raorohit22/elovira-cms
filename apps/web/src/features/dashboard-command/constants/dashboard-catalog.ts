/**
 * @fileoverview Frontend Widget Catalog, Secondary Views & Permission Authorization Matrix
 * @module features/dashboard-command/constants/dashboard-catalog
 */

import type {
  DashboardDatePreset,
  DashboardFilterState,
  DashboardSectionId,
  DashboardViewId,
  DashboardWidgetSize,
} from '@elovira/contracts';
import {
  Activity,
  BarChart3,
  Briefcase,
  Building2,
  CalendarClock,
  DollarSign,
  FlaskConical,
  LayoutDashboard,
  Pill,
  Users,
  type LucideIcon,
} from 'lucide-react';
import { hasAnyPermission, type PermissionSubject } from '@/lib/permissions';

export interface DashboardViewDefinition {
  id: DashboardViewId;
  label: string;
  description: string;
  icon: LucideIcon;
  sections: readonly DashboardSectionId[];
}

export interface DashboardWidgetMetadata {
  widgetId: string;
  title: string;
  description: string;
  section: DashboardSectionId;
  defaultSize: DashboardWidgetSize;
}

export const SECTION_PERMISSION_MAP: Readonly<Record<DashboardSectionId, readonly string[]>> = {
  executive: ['clinic:dashboard:read'],
  clinical: ['clinic:doctor-portal:read', 'clinic:encounters:read', 'clinic:vitals:read'],
  front_desk: ['clinic:appointments:read', 'clinic:queue:read'],
  workforce: ['clinic:practitioners:read', 'clinic:staff:read'],
  financial: ['clinic:finance:read', 'clinic:invoices:read', 'accounting:read'],
  pharmacy: ['clinic:pharmacy:read'],
  diagnostics: ['clinic:lab:read', 'clinic:radiology:read'],
  patients: ['clinic:patients:read'],
  administration: ['iam:roles:read', 'settings:read', 'audit:read', 'users:write'],
  reports: ['clinic:reports:read'],
};

export const DASHBOARD_VIEWS: readonly DashboardViewDefinition[] = [
  {
    id: 'overview',
    label: 'Overview',
    description: 'Unified command summary across all permitted modules',
    icon: LayoutDashboard,
    sections: ['executive', 'clinical', 'front_desk', 'workforce', 'financial', 'pharmacy', 'diagnostics', 'patients', 'administration', 'reports'],
  },
  {
    id: 'clinical',
    label: 'Clinical',
    description: 'Consultations, triage vitals, encounters & nursing care',
    icon: Activity,
    sections: ['clinical'],
  },
  {
    id: 'front-desk',
    label: 'Front Desk',
    description: 'Appointments, patient check-ins, queue & POS intake',
    icon: CalendarClock,
    sections: ['front_desk'],
  },
  {
    id: 'workforce',
    label: 'Workforce',
    description: 'Practitioners, HR staff, schedules, attendance & leaves',
    icon: Briefcase,
    sections: ['workforce'],
  },
  {
    id: 'financial',
    label: 'Financial',
    description: 'Collections, refunds, unpaid invoices & expenses',
    icon: DollarSign,
    sections: ['financial'],
  },
  {
    id: 'pharmacy',
    label: 'Pharmacy',
    description: 'Dispensary queue, stock alerts, batches & suppliers',
    icon: Pill,
    sections: ['pharmacy'],
  },
  {
    id: 'diagnostics',
    label: 'Diagnostics',
    description: 'Laboratory workflow, pending reports & RIS/PACS imaging',
    icon: FlaskConical,
    sections: ['diagnostics'],
  },
  {
    id: 'patients',
    label: 'Patients',
    description: 'Patient registry, registrations & demographics',
    icon: Users,
    sections: ['patients'],
  },
  {
    id: 'admin',
    label: 'Administration',
    description: 'Organization governance, roles, alerts & security audit',
    icon: Building2,
    sections: ['administration'],
  },
  {
    id: 'reports',
    label: 'Reports',
    description: 'Clinical ICD diagnoses, practitioner utilization & revenue mix',
    icon: BarChart3,
    sections: ['reports'],
  },
];

export const DASHBOARD_WIDGETS: readonly DashboardWidgetMetadata[] = [
  { widgetId: 'exec_kpis', title: 'Executive KPI Command Strip', description: 'Top-line patients, appointments, net revenue & active staff', section: 'executive', defaultSize: 'full' },
  { widgetId: 'exec_appt_chart', title: 'Appointment Volume Analytics', description: 'Completed, ongoing & cancelled encounter series', section: 'executive', defaultSize: 'lg' },
  { widgetId: 'clin_overview', title: 'Clinical Operations Pulse', description: 'Encounters, vitals alerts, assessments & telehealth volume', section: 'clinical', defaultSize: 'full' },
  { widgetId: 'clin_doctor_workbench', title: 'Physician Consultation Summary', description: 'Personal schedule, upcoming patient & telehealth volume', section: 'clinical', defaultSize: 'full' },
  { widgetId: 'clin_nurse_triage', title: 'Nursing Triage & Vitals Station', description: 'Live triage queue, vitals trend & medication schedules', section: 'clinical', defaultSize: 'full' },
  { widgetId: 'clin_departments_chart', title: 'Top Clinical Specialties', description: 'Departmental outpatient volume distribution', section: 'clinical', defaultSize: 'md' },
  { widgetId: 'fd_overview', title: 'Front Desk & Queue Telemetry', description: 'Check-ins, waiting tokens, wait time & footfall flow', section: 'front_desk', defaultSize: 'full' },
  { widgetId: 'fd_upcoming_appts', title: 'Upcoming Appointments', description: 'Next scheduled outpatient & telehealth consultations', section: 'front_desk', defaultSize: 'md' },
  { widgetId: 'fd_all_appts_table', title: 'Recent Clinical Appointments', description: 'Live status roster across active appointments', section: 'front_desk', defaultSize: 'lg' },
  { widgetId: 'wf_overview', title: 'Workforce & Attendance Overview', description: 'Staff counts, daily attendance & department headcount', section: 'workforce', defaultSize: 'full' },
  { widgetId: 'wf_popular_doctors', title: 'Top Practitioners', description: 'Leading doctors ranked by confirmed consultation bookings', section: 'workforce', defaultSize: 'lg' },
  { widgetId: 'wf_doctors_schedule', title: 'Practitioner Availability', description: 'On-duty, unavailable & leave status roster', section: 'workforce', defaultSize: 'md' },
  { widgetId: 'wf_leave_requests', title: 'Pending Leave Requests', description: 'One-click staff leave review queue', section: 'workforce', defaultSize: 'md' },
  { widgetId: 'fin_overview', title: 'Financial & Revenue Summary', description: 'Gross collections, refunds, arrears & expenses', section: 'financial', defaultSize: 'full' },
  { widgetId: 'fin_income_treatment', title: 'Income By Service', description: 'Highest performing clinical tariffs & packages', section: 'financial', defaultSize: 'md' },
  { widgetId: 'fin_recent_transactions', title: 'Recent Payment Ledger', description: 'Latest invoices paid & refund disbursements', section: 'financial', defaultSize: 'md' },
  { widgetId: 'pharm_overview', title: 'Pharmacy & Inventory Control', description: 'Pending Rx queue, stock thresholds & batch expiries', section: 'pharmacy', defaultSize: 'full' },
  { widgetId: 'diag_overview', title: 'Laboratory & Radiology Pipeline', description: 'Pending specimens, unverified results & RIS/PACS orders', section: 'diagnostics', defaultSize: 'full' },
  { widgetId: 'pat_overview', title: 'Patient Demographics & Growth', description: 'Registrations, age distribution, gender & consent compliance', section: 'patients', defaultSize: 'md' },
  { widgetId: 'pat_top_patients', title: 'Frequent Patient Visits', description: 'Patients ranked by visit volume and billed history', section: 'patients', defaultSize: 'md' },
  { widgetId: 'admin_overview', title: 'Administration & Security Audit', description: 'Users, roles, branches, delivery failures & IAM audit feed', section: 'administration', defaultSize: 'full' },
  { widgetId: 'rep_overview', title: 'Clinical & Financial Analytics', description: 'ICD diagnoses, practitioner utilization & category mix', section: 'reports', defaultSize: 'full' },
];

export const WIDGET_META_MAP = new Map(DASHBOARD_WIDGETS.map((w) => [w.widgetId, w]));

export function getAuthorizedSectionsClient(user: PermissionSubject | null | undefined): DashboardSectionId[] {
  if (!user) return [];
  const all = Object.keys(SECTION_PERMISSION_MAP) as DashboardSectionId[];
  if (user.isSuperAdmin) return all;
  return all.filter((sec) => hasAnyPermission(SECTION_PERMISSION_MAP[sec], user));
}

export function getAuthorizedViewsClient(user: PermissionSubject | null | undefined): DashboardViewDefinition[] {
  const sections = new Set(getAuthorizedSectionsClient(user));
  return DASHBOARD_VIEWS.filter((v) => v.sections.some((sec) => sections.has(sec)));
}

export function isDashboardViewAuthorizedClient(
  viewId: string | null | undefined,
  user: PermissionSubject | null | undefined,
): boolean {
  if (!viewId) return Boolean(user);
  return getAuthorizedViewsClient(user).some((v) => v.id === viewId);
}

export function resolveDatePresetRange(preset: DashboardDatePreset): DashboardFilterState {
  const now = new Date();
  const to = now.toISOString().slice(0, 10);
  const start = new Date(now);
  if (preset === 'today') {
    return { preset, from: to, to };
  }
  const days = preset === '7d' ? 7 : preset === '90d' ? 90 : preset === 'year' ? 365 : 30;
  start.setDate(start.getDate() - days);
  return { preset, from: start.toISOString().slice(0, 10), to };
}

export const WIDGET_SPAN_CLASSES: Readonly<Record<DashboardWidgetSize, string>> = {
  sm: 'col-span-12 lg:col-span-4',
  md: 'col-span-12 lg:col-span-6',
  lg: 'col-span-12 lg:col-span-8',
  full: 'col-span-12',
};

const SIZE_ORDER: readonly DashboardWidgetSize[] = ['sm', 'md', 'lg', 'full'];

export function nextWidgetSize(current: DashboardWidgetSize): DashboardWidgetSize {
  const idx = SIZE_ORDER.indexOf(current);
  return SIZE_ORDER[(idx + 1) % SIZE_ORDER.length];
}
