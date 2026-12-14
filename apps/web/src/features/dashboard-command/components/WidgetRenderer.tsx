/**
 * @fileoverview Centralized Registry Renderer Mapping Widget IDs to Permission-Safe Components
 * @module features/dashboard-command/components/WidgetRenderer
 */

import type { UnifiedDashboardTelemetry } from '@elovira/contracts';
import { AllAppointmentsTable } from '@/components/dashboard/AllAppointmentsTable';
import { AppointmentStatsChart } from '@/components/dashboard/AppointmentStatsChart';
import { DoctorsScheduleWidget } from '@/components/dashboard/DoctorsScheduleWidget';
import { IncomeByTreatmentWidget } from '@/components/dashboard/IncomeByTreatmentWidget';
import { LeaveRequestsWidget } from '@/components/dashboard/LeaveRequestsWidget';
import { PopularDoctorsGrid } from '@/components/dashboard/PopularDoctorsGrid';
import { RecentTransactionsWidget } from '@/components/dashboard/RecentTransactionsWidget';
import { TopDepartmentsChart } from '@/components/dashboard/TopDepartmentsChart';
import { TopPatientsWidget } from '@/components/dashboard/TopPatientsWidget';
import { UpcomingAppointmentsWidget } from '@/components/dashboard/UpcomingAppointmentsWidget';
import {
  AdministrationOverviewWidget,
  ReportsOverviewWidget,
} from './sections/AdminReportsWidgets';
import {
  ClinicalOverviewWidget,
  DoctorWorkbenchPanel,
  FrontDeskOverviewWidget,
  NurseTriagePanel,
} from './sections/ClinicalFrontDeskWidgets';
import {
  DiagnosticsOverviewWidget,
  PatientOverviewWidget,
} from './sections/DiagnosticsPatientsWidgets';
import { ExecutiveKpisWidget } from './sections/ExecutiveOverviewWidgets';
import {
  FinancialOverviewWidget,
  WorkforceOverviewWidget,
} from './sections/WorkforceFinancialWidgets';
import { PharmacistPanelWidget } from './PharmacistPanelWidget';

export interface WidgetRendererProps {
  widgetId: string;
  telemetry: UnifiedDashboardTelemetry;
  compactMode?: boolean;
}

export function WidgetRenderer({ widgetId, telemetry, compactMode = false }: WidgetRendererProps) {
  switch (widgetId) {
    case 'exec_kpis':
      return <ExecutiveKpisWidget data={telemetry.executive} />;
    case 'exec_appt_chart':
      return <AppointmentStatsChart />;
    case 'clin_overview':
      return <ClinicalOverviewWidget data={telemetry.clinical} />;
    case 'clin_doctor_workbench':
      return telemetry.clinical?.doctorPortalAvailable ? <DoctorWorkbenchPanel /> : null;
    case 'clin_nurse_triage':
      return telemetry.clinical?.nurseTelemetry ? <NurseTriagePanel /> : null;
    case 'clin_departments_chart':
      return <TopDepartmentsChart />;
    case 'fd_overview':
      return <FrontDeskOverviewWidget data={telemetry.frontDesk} compact={compactMode} />;
    case 'fd_upcoming_appts':
      return <UpcomingAppointmentsWidget />;
    case 'fd_all_appts_table':
      return <AllAppointmentsTable />;
    case 'wf_overview':
      return <WorkforceOverviewWidget data={telemetry.workforce} />;
    case 'wf_popular_doctors':
      return <PopularDoctorsGrid />;
    case 'wf_doctors_schedule':
      return <DoctorsScheduleWidget />;
    case 'wf_leave_requests':
      return <LeaveRequestsWidget />;
    case 'fin_overview':
      return <FinancialOverviewWidget data={telemetry.financial} />;
    case 'fin_income_treatment':
      return <IncomeByTreatmentWidget />;
    case 'fin_recent_transactions':
      return <RecentTransactionsWidget />;
    case 'pharm_overview':
      return <PharmacistPanelWidget compact={compactMode} />;
    case 'diag_overview':
      return <DiagnosticsOverviewWidget data={telemetry.diagnostics} />;
    case 'pat_overview':
      return <PatientOverviewWidget data={telemetry.patients} />;
    case 'pat_top_patients':
      return <TopPatientsWidget />;
    case 'admin_overview':
      return (
        <AdministrationOverviewWidget
          data={telemetry.administration}
          isSuperAdmin={telemetry.scopeContext.isSuperAdmin}
        />
      );
    case 'rep_overview':
      return <ReportsOverviewWidget data={telemetry.reports} />;
    default:
      return null;
  }
}
