/**
 * @fileoverview Unified Enterprise Administration Dashboard Contracts
 * @module @elovira/contracts/unified-dashboard
 */

import type {
  AdminDashboardTelemetry,
  NurseDashboardTelemetry,
  PharmacistDashboardTelemetry,
  ReceptionistDashboardTelemetry,
} from './clinic';

export type DashboardViewId =
  | 'overview'
  | 'clinical'
  | 'front-desk'
  | 'workforce'
  | 'financial'
  | 'pharmacy'
  | 'diagnostics'
  | 'patients'
  | 'admin'
  | 'reports';

export type DashboardSectionId =
  | 'executive'
  | 'clinical'
  | 'front_desk'
  | 'workforce'
  | 'financial'
  | 'pharmacy'
  | 'diagnostics'
  | 'patients'
  | 'administration'
  | 'reports';

export type DashboardWidgetSize = 'sm' | 'md' | 'lg' | 'full';

export type DashboardDatePreset = 'today' | '7d' | '30d' | '90d' | 'year' | 'custom';

export interface DashboardWidgetPreference {
  widgetId: string;
  order: number;
  visible: boolean;
  size: DashboardWidgetSize;
}

export interface DashboardFilterState {
  from?: string;
  to?: string;
  preset?: DashboardDatePreset;
  branchId?: string;
  departmentId?: string;
}

export interface UnifiedDashboardPreferences {
  viewId: DashboardViewId;
  isCustom: boolean;
  layout: DashboardWidgetPreference[];
  filters: DashboardFilterState;
  updatedAt: string | null;
}

export interface SaveDashboardPreferencesInput {
  viewId: DashboardViewId;
  layout: DashboardWidgetPreference[];
  filters?: DashboardFilterState;
}

export interface UnifiedExecutiveSection {
  doctorsCount: number;
  patientsCount: number;
  newPatientsInRange: number;
  appointmentsInRange: number;
  todayAppointments: number;
  completedAppointments: number;
  pendingAppointments: number;
  cancelledAppointments: number;
  noShowAppointments: number;
  activeStaffCount: number;
  revenueCollected: number;
  refundsAmount: number;
  outstandingAmount: number;
  netRevenue: number;
  pendingLabOrders: number;
  waitingQueueCount: number;
  adminTelemetry?: AdminDashboardTelemetry;
}

export interface UnifiedClinicalSection {
  activeEncounters: number;
  finalizedEncounters: number;
  vitalsRecordedInRange: number;
  criticalVitalsAlerts: number;
  pendingAssessments: number;
  pendingFollowups: number;
  telehealthSessions: number;
  departmentVolume: Array<{ specialty: string; count: number }>;
  nurseTelemetry?: NurseDashboardTelemetry;
  doctorPortalAvailable?: boolean;
}

export interface UnifiedFrontDeskSection {
  todayAppointments: number;
  checkedInCount: number;
  waitingQueueCount: number;
  calledQueueCount: number;
  noShowCount: number;
  cancelledCount: number;
  walkinQueueCount: number;
  avgWaitMinutes: number;
  collectedInRange: number;
  receptionistTelemetry?: ReceptionistDashboardTelemetry;
}

export interface UnifiedWorkforceSection {
  totalStaff: number;
  activeDoctors: number;
  activeNurses: number;
  activeReceptionists: number;
  onLeaveCount: number;
  pendingLeaveRequests: number;
  attendancePresentToday: number;
  attendanceLateToday: number;
  attendanceAbsentToday: number;
  availableDoctorsCount: number;
  unavailableDoctorsCount: number;
  departmentHeadcount: Array<{ departmentId: string; departmentName: string; staffCount: number }>;
}

export interface UnifiedFinancialSection {
  grossRevenue: number;
  refundsTotal: number;
  netRevenue: number;
  unpaidInvoicesCount: number;
  unpaidInvoicesAmount: number;
  paidInvoicesCount: number;
  totalExpenses: number;
  paymentMethods: Array<{ method: string; amount: number; count: number }>;
  incomeByService: Array<{ name: string; count: number; revenue: number }>;
  recentTransactions: AdminDashboardTelemetry['recentTransactions'];
}

export interface UnifiedDiagnosticsSection {
  pendingLabOrders: number;
  collectedSpecimens: number;
  processingLabOrders: number;
  completedLabToday: number;
  unverifiedReportsCount: number;
  criticalLabResults: number;
  totalRadiologyOrders: number;
  pendingRadiologyOrders: number;
  completedRadiologyOrders: number;
  recentLabOrders: Array<{
    id: string;
    orderNumber: string;
    patientName: string;
    testName: string;
    status: string;
    interpretation: string | null;
    orderedAt: string;
  }>;
  radiologyByModality: Array<{ modality: string; count: number }>;
}

export interface UnifiedPatientsSection {
  totalPatients: number;
  activePatients: number;
  newRegistrations: number;
  pendingConsents: number;
  genderBreakdown: Array<{ gender: string; count: number }>;
  ageBuckets: Array<{ bucket: string; count: number }>;
  topPatients: AdminDashboardTelemetry['topPatients'];
}

export interface UnifiedAdministrationSection {
  totalUsers: number;
  activeUsers: number;
  configuredRoles: number;
  activeBranches: number;
  unreadNotifications: number;
  failedNotificationDeliveries: number;
  recentAuditCount: number;
  recentAudits: Array<{
    id: string;
    action: string;
    actorId: string;
    resourceType: string;
    createdAt: string;
  }>;
}

export interface UnifiedReportsSection {
  topDiagnoses: Array<{ icdCode: string; diagnosisName: string; cases: number }>;
  doctorUtilization: Array<{ doctorName: string; specialty: string; bookings: number; completed: number }>;
  revenueByCategory: Array<{ category: string; revenue: number }>;
}

export interface UnifiedDashboardScopeContext {
  isSuperAdmin: boolean;
  tenantId: string;
  allowedBranches: string[];
  allowedDepartments: string[];
}

export interface UnifiedDashboardTelemetry {
  generatedAt: string;
  appliedFilters: {
    from: string;
    to: string;
    branchId: string | null;
    departmentId: string | null;
  };
  authorizedSections: DashboardSectionId[];
  availableViews: DashboardViewId[];
  scopeContext: UnifiedDashboardScopeContext;
  executive?: UnifiedExecutiveSection;
  clinical?: UnifiedClinicalSection;
  frontDesk?: UnifiedFrontDeskSection;
  workforce?: UnifiedWorkforceSection;
  financial?: UnifiedFinancialSection;
  pharmacy?: PharmacistDashboardTelemetry;
  diagnostics?: UnifiedDiagnosticsSection;
  patients?: UnifiedPatientsSection;
  administration?: UnifiedAdministrationSection;
  reports?: UnifiedReportsSection;
}
