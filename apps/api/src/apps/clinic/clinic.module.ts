import { ClinicMemoryStore } from './shared/clinic-memory.store';
/**
 * @fileoverview Clinic Application Root Module
 * @module apps/clinic/clinic.module
 * @description
 * High-cohesion NestJS application module bundling all 28 clinical feature modules.
 */

import { Module, Global } from '@nestjs/common';
import { NotificationsModule } from '../../modules/notifications/notifications.module';
import { GovernanceModule } from '../../modules/governance/governance.module';
import { FilesModule } from '../../modules/files/files.module';
import { NumberingModule } from '../../modules/numbering/numbering.module';
import { AuditModule } from '../../modules/audit/audit.module';
import { DocumentsModule as CoreDocumentsModule } from '../../modules/documents/documents.module';
import { BrandingModule } from '../../modules/branding/branding.module';
import { JobsModule } from '../../modules/jobs/jobs.module';
import { RegionalModule } from '../../modules/regional/regional.module';
import { AccountingModule } from '../../modules/accounting/accounting.module';
import { InventoryModule } from '../../modules/inventory/inventory.module';
import { EventsModule } from '../../modules/events/events.module';
import { SearchModule } from '../../modules/search/search.module';
import { LocalizationModule } from '../../modules/localization/localization.module';
import { ReferenceDataModule } from '../../modules/reference-data/reference-data.module';
import { ClinicRepository } from './repositories/clinic.repository';
import { ClinicDashboardRepository } from './repositories/clinic-dashboard.repository';
import { RoleTelemetryRepository } from './repositories/role-telemetry.repository';
import { MedicalHistoryRepository } from './repositories/medical-history.repository';
import { ClinicOperationsRepository } from './repositories/clinic-operations.repository';
import { DiagnosticsPharmacyRepository } from './repositories/diagnostics-pharmacy.repository';
import { FinancialRepository } from './repositories/financial.repository';
import { PatientPortalRepository } from './repositories/patient-portal.repository';
import { DoctorPortalRepository } from './repositories/doctor-portal.repository';
import { ClinicService } from './clinic.service';

// Modular Feature Controllers
import { DashboardController } from './modules/01-dashboard/dashboard.controller';
import { PatientRegistrationController } from './modules/02-patient-registration/patient-registration.controller';
import { PatientDirectoryController } from './modules/03-patient-directory/patient-directory.controller';
import { AppointmentsController } from './modules/04-appointments/appointments.controller';
import { QueueController } from './modules/05-queue/queue.controller';
import { PractitionersController } from './modules/06-practitioners/practitioners.controller';
import { EncountersController } from './modules/07-encounters/encounters.controller';
import { EhrController } from './modules/08-ehr/ehr.controller';
import { VitalsController } from './modules/09-vitals/vitals.controller';
import { MedicalHistoryController } from './modules/10-medical-history/medical-history.controller';
import { DiagnosesController } from './modules/11-diagnoses/diagnoses.controller';
import { PrescriptionsController } from './modules/12-prescriptions/prescriptions.controller';
import { LaboratoryController } from './modules/13-laboratory/laboratory.controller';
import { PharmacyController, RadiologyController } from './modules/14-pharmacy/pharmacy.controller';
import { ProceduresController } from './modules/15-procedures/procedures.controller';
import { BillingController } from './modules/16-billing/billing.controller';
import { FinanceController } from './modules/16-billing/finance.controller';
import { TariffsController, SpecializationsController } from './modules/17-tariffs/tariffs.controller';
import { TeleconsultationController } from './modules/18-teleconsultation/teleconsultation.controller';
import { PatientPortalController } from './modules/18-teleconsultation/patient-portal.controller';
import { PortalController } from './modules/19-portal/portal.controller';
import { NotificationsController } from './modules/20-notifications/notifications.controller';
import { DocumentsController } from './modules/21-documents/documents.controller';
import { ClinicalFormsController } from './modules/22-clinical-forms/clinical-forms.controller';
import { FollowUpController } from './modules/23-follow-up/follow-up.controller';
import {
  StaffController,
  DepartmentsController,
  AssetsController,
  ExpensesController,
  HrmOperationsController,
} from './modules/24-staff/staff.controller';
import { BranchesController } from './modules/25-branches/branches.controller';
import { BranchesRepository } from './modules/25-branches/branches.repository';
import { SpecialtyClinicalController } from './modules/31-specialty-clinical/specialty-clinical.controller';
import { SpecialtyClinicalService } from './modules/31-specialty-clinical/specialty-clinical.service';
import { AssessmentsRepository } from './modules/31-specialty-clinical/assessments.repository';
import { InsightsRepository } from './modules/31-specialty-clinical/insights.repository';
import { DiabetesRepository } from './modules/31-specialty-clinical/diabetes.repository';
import { CampsRepository } from './modules/31-specialty-clinical/camps.repository';
import { HrmAssetsRepository } from './repositories/hrm-assets.repository';
import { GeographicRepository } from './modules/25-branches/geographic.repository';
import { GeographicController } from './modules/25-branches/geographic.controller';
import { IncomeClaimsRepository } from './modules/16-billing/income-claims.repository';
import { CmsRepository } from './modules/32-cms-support/cms.repository';
import { SupportRepository } from './modules/32-cms-support/support.repository';
import { CmsController, SupportController } from './modules/32-cms-support/cms-support.controller';
import { WorkspaceRepository } from './modules/33-workspace/workspace.repository';
import { NursingOpsRepository } from './modules/33-workspace/nursing-ops.repository';
import { WorkspaceController } from './modules/33-workspace/workspace.controller';
import { PrimitivesModule } from '../../modules/primitives/primitives.module';
import { ReportsController } from './modules/26-reports/reports.controller';
import { ReportExportService } from './modules/26-reports/report-export.service';
import { ConsentController } from './modules/27-consent/consent.controller';
import { TerminologyController } from './modules/28-terminology/terminology.controller';
import { DoctorPortalController } from './modules/29-doctor-portal/doctor-portal.controller';
import { PackagesController } from './modules/30-packages/packages.controller';
import { PackagesRepository } from './modules/30-packages/packages.repository';
import { PackagesService } from './modules/30-packages/packages.service';
import { PublicQueueController } from './modules/05-queue/public-queue.controller';
import { PublicQueueRepository } from './modules/05-queue/public-queue.repository';
import { PharmacyOpsRepository } from './modules/14-pharmacy/pharmacy-ops.repository';
import { RadiologyPacsRepository } from './modules/14-pharmacy/radiology-pacs.repository';
import { TeleconsultationRepository } from './modules/18-teleconsultation/teleconsultation.repository';
import { TeleconsultationSignalingGateway } from './modules/18-teleconsultation/teleconsultation-signaling.gateway';

// Modular Feature Services
import { DashboardService } from './modules/01-dashboard/dashboard.service';
import { PatientRegistrationService } from './modules/02-patient-registration/patient-registration.service';
import { PatientDirectoryService } from './modules/03-patient-directory/patient-directory.service';
import { AppointmentsService } from './modules/04-appointments/appointments.service';
import { QueueService } from './modules/05-queue/queue.service';
import { PractitionersService } from './modules/06-practitioners/practitioners.service';
import { EncountersService } from './modules/07-encounters/encounters.service';
import { EhrService } from './modules/08-ehr/ehr.service';
import { VitalsService } from './modules/09-vitals/vitals.service';
import { MedicalHistoryService } from './modules/10-medical-history/medical-history.service';
import { DiagnosesService } from './modules/11-diagnoses/diagnoses.service';
import { PrescriptionsService } from './modules/12-prescriptions/prescriptions.service';
import { LaboratoryService } from './modules/13-laboratory/laboratory.service';
import { PharmacyService } from './modules/14-pharmacy/pharmacy.service';
import { ProceduresService } from './modules/15-procedures/procedures.service';
import { BillingService } from './modules/16-billing/billing.service';
import { TariffsService } from './modules/17-tariffs/tariffs.service';
import { TeleconsultationService } from './modules/18-teleconsultation/teleconsultation.service';
import { PortalService } from './modules/19-portal/portal.service';
import { NotificationsService } from './modules/20-notifications/notifications.service';
import { DocumentsService } from './modules/21-documents/documents.service';
import { ClinicalFormsService } from './modules/22-clinical-forms/clinical-forms.service';
import { FollowUpService } from './modules/23-follow-up/follow-up.service';
import { StaffService } from './modules/24-staff/staff.service';
import { BranchesService } from './modules/25-branches/branches.service';
import { ReportsService } from './modules/26-reports/reports.service';
import { ConsentService } from './modules/27-consent/consent.service';
import { TerminologyService } from './modules/28-terminology/terminology.service';
import { DoctorPortalService } from './modules/29-doctor-portal/doctor-portal.service';

const featureControllers = [
  DashboardController,
  PatientRegistrationController,
  PatientDirectoryController,
  AppointmentsController,
  QueueController,
  PublicQueueController,
  PractitionersController,
  EncountersController,
  EhrController,
  VitalsController,
  MedicalHistoryController,
  DiagnosesController,
  PrescriptionsController,
  LaboratoryController,
  PharmacyController,
  RadiologyController,
  ProceduresController,
  BillingController,
  FinanceController,
  TariffsController,
  SpecializationsController,
  TeleconsultationController,
  PatientPortalController,
  PortalController,
  NotificationsController,
  DocumentsController,
  ClinicalFormsController,
  FollowUpController,
  StaffController,
  DepartmentsController,
  AssetsController,
  ExpensesController,
  HrmOperationsController,
  BranchesController,
  ReportsController,
  ConsentController,
  TerminologyController,
  DoctorPortalController,
  PackagesController,
  SpecialtyClinicalController,
  GeographicController,
  CmsController,
  SupportController,
  WorkspaceController,
];

const featureServices = [
  DashboardService,
  PatientRegistrationService,
  PatientDirectoryService,
  AppointmentsService,
  QueueService,
  PractitionersService,
  EncountersService,
  EhrService,
  VitalsService,
  MedicalHistoryService,
  DiagnosesService,
  PrescriptionsService,
  LaboratoryService,
  PharmacyService,
  ProceduresService,
  BillingService,
  TariffsService,
  TeleconsultationService,
  PortalService,
  NotificationsService,
  DocumentsService,
  ClinicalFormsService,
  FollowUpService,
  StaffService,
  BranchesService,
  ReportsService,
  ReportExportService,
  ConsentService,
  TerminologyService,
  DoctorPortalService,
  PackagesService,
  SpecialtyClinicalService,
];

@Global()
@Module({
  imports: [NotificationsModule, GovernanceModule, FilesModule, NumberingModule, AuditModule, CoreDocumentsModule, BrandingModule, JobsModule, RegionalModule, AccountingModule, InventoryModule, EventsModule, SearchModule, LocalizationModule, ReferenceDataModule, PrimitivesModule],
  controllers: [...featureControllers],
  providers: [
    ClinicMemoryStore,
    ClinicRepository,
    ClinicDashboardRepository,
    RoleTelemetryRepository,
    MedicalHistoryRepository,
    ClinicOperationsRepository,
    DiagnosticsPharmacyRepository,
    FinancialRepository,
    PatientPortalRepository,
    DoctorPortalRepository,
    PackagesRepository,
    PublicQueueRepository,
    PharmacyOpsRepository,
    RadiologyPacsRepository,
    TeleconsultationRepository,
    TeleconsultationSignalingGateway,
    BranchesRepository,
    GeographicRepository,
    HrmAssetsRepository,
    IncomeClaimsRepository,
    CmsRepository,
    SupportRepository,
    WorkspaceRepository,
    NursingOpsRepository,
    AssessmentsRepository,
    InsightsRepository,
    DiabetesRepository,
    CampsRepository,
    ClinicService,
    ...featureServices,
  ],
  exports: [
    ClinicMemoryStore,
    ClinicRepository,
    ClinicDashboardRepository,
    RoleTelemetryRepository,
    MedicalHistoryRepository,
    ClinicOperationsRepository,
    DiagnosticsPharmacyRepository,
    FinancialRepository,
    PatientPortalRepository,
    DoctorPortalRepository,
    PackagesRepository,
    PublicQueueRepository,
    PharmacyOpsRepository,
    RadiologyPacsRepository,
    TeleconsultationRepository,
    TeleconsultationSignalingGateway,
    BranchesRepository,
    GeographicRepository,
    HrmAssetsRepository,
    IncomeClaimsRepository,
    CmsRepository,
    SupportRepository,
    WorkspaceRepository,
    NursingOpsRepository,
    AssessmentsRepository,
    InsightsRepository,
    DiabetesRepository,
    CampsRepository,
    ClinicService,
    ...featureServices,
  ],
})
export class ClinicModule {}
