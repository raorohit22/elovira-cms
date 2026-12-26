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
import { MastersModule } from '../../modules/masters/masters.module';
import { LabTestCatalogRepository } from './modules/laboratory/lab-test-catalog.repository';
import { ClinicRepository } from './repositories/clinic.repository';
import { ClinicDashboardRepository } from './repositories/clinic-dashboard.repository';
import { RoleTelemetryRepository } from './repositories/role-telemetry.repository';
import { UnifiedDashboardRepository } from './repositories/unified-dashboard.repository';
import { MedicalHistoryRepository } from './repositories/medical-history.repository';
import { ClinicOperationsRepository } from './repositories/clinic-operations.repository';
import { DiagnosticsPharmacyRepository } from './repositories/diagnostics-pharmacy.repository';
import { FinancialRepository } from './repositories/financial.repository';
import { PatientPortalRepository } from './repositories/patient-portal.repository';
import { DoctorPortalRepository } from './repositories/doctor-portal.repository';
import { ClinicService } from './clinic.service';

// Modular Feature Controllers
import { DashboardController } from './modules/dashboard/dashboard.controller';
import { PatientRegistrationController } from './modules/patient-registration/patient-registration.controller';
import { PatientDirectoryController } from './modules/patient-directory/patient-directory.controller';
import { AppointmentsController } from './modules/appointments/appointments.controller';
import { QueueController } from './modules/queue/queue.controller';
import { PractitionersController } from './modules/practitioners/practitioners.controller';
import { EncountersController } from './modules/encounters/encounters.controller';
import { EhrController } from './modules/ehr/ehr.controller';
import { VitalsController } from './modules/vitals/vitals.controller';
import { MedicalHistoryController } from './modules/medical-history/medical-history.controller';
import { DiagnosesController } from './modules/diagnoses/diagnoses.controller';
import { PrescriptionsController } from './modules/prescriptions/prescriptions.controller';
import { LaboratoryController } from './modules/laboratory/laboratory.controller';
import { PharmacyController, RadiologyController } from './modules/pharmacy/pharmacy.controller';
import { ProceduresController } from './modules/procedures/procedures.controller';
import { BillingController } from './modules/billing/billing.controller';
import { FinanceController } from './modules/billing/finance.controller';
import { TariffsController, SpecializationsController } from './modules/tariffs/tariffs.controller';
import { TeleconsultationController } from './modules/teleconsultation/teleconsultation.controller';
import { PatientPortalController } from './modules/teleconsultation/patient-portal.controller';
import { PortalController } from './modules/portal/portal.controller';
import { NotificationsController } from './modules/notifications/notifications.controller';
import { DocumentsController } from './modules/documents/documents.controller';
import { ClinicalFormsController } from './modules/clinical-forms/clinical-forms.controller';
import { FollowUpController } from './modules/follow-up/follow-up.controller';
import {
  StaffController,
  DepartmentsController,
  AssetsController,
  ExpensesController,
  HrmOperationsController,
} from './modules/staff/staff.controller';
import { BranchesController } from './modules/branches/branches.controller';
import { BranchesRepository } from './modules/branches/branches.repository';
import { SpecialtyClinicalController } from './modules/specialty-clinical/specialty-clinical.controller';
import { SpecialtyClinicalService } from './modules/specialty-clinical/specialty-clinical.service';
import { AssessmentsRepository } from './modules/specialty-clinical/assessments.repository';
import { InsightsRepository } from './modules/specialty-clinical/insights.repository';
import { DiabetesRepository } from './modules/specialty-clinical/diabetes.repository';
import { CampsRepository } from './modules/specialty-clinical/camps.repository';
import { HrmAssetsRepository } from './repositories/hrm-assets.repository';
import { GeographicRepository } from './modules/branches/geographic.repository';
import { GeographicController } from './modules/branches/geographic.controller';
import { IncomeClaimsRepository } from './modules/billing/income-claims.repository';
import { SupportRepository } from './modules/cms-support/support.repository';
import { SupportController } from './modules/cms-support/cms-support.controller';
import { WorkspaceRepository } from './modules/workspace/workspace.repository';
import { NursingOpsRepository } from './modules/workspace/nursing-ops.repository';
import { WorkspaceController } from './modules/workspace/workspace.controller';
import { PrimitivesModule } from '../../modules/primitives/primitives.module';
import { ReportsController } from './modules/reports/reports.controller';
import { ReportExportService } from './modules/reports/report-export.service';
import { ConsentController } from './modules/consent/consent.controller';
import { TerminologyController } from './modules/terminology/terminology.controller';
import { DoctorPortalController } from './modules/doctor-portal/doctor-portal.controller';
import { PackagesController } from './modules/packages/packages.controller';
import { PackagesRepository } from './modules/packages/packages.repository';
import { PackagesService } from './modules/packages/packages.service';
import { PublicQueueController } from './modules/queue/public-queue.controller';
import { PublicQueueRepository } from './modules/queue/public-queue.repository';
import { PharmacyOpsRepository } from './modules/pharmacy/pharmacy-ops.repository';
import { RadiologyPacsRepository } from './modules/pharmacy/radiology-pacs.repository';
import { TeleconsultationRepository } from './modules/teleconsultation/teleconsultation.repository';
import { TeleconsultationSignalingGateway } from './modules/teleconsultation/teleconsultation-signaling.gateway';

// Modular Feature Services
import { DashboardService } from './modules/dashboard/dashboard.service';
import { PatientRegistrationService } from './modules/patient-registration/patient-registration.service';
import { PatientDirectoryService } from './modules/patient-directory/patient-directory.service';
import { AppointmentsService } from './modules/appointments/appointments.service';
import { QueueService } from './modules/queue/queue.service';
import { PractitionersService } from './modules/practitioners/practitioners.service';
import { EncountersService } from './modules/encounters/encounters.service';
import { EhrService } from './modules/ehr/ehr.service';
import { VitalsService } from './modules/vitals/vitals.service';
import { MedicalHistoryService } from './modules/medical-history/medical-history.service';
import { DiagnosesService } from './modules/diagnoses/diagnoses.service';
import { PrescriptionsService } from './modules/prescriptions/prescriptions.service';
import { LaboratoryService } from './modules/laboratory/laboratory.service';
import { PharmacyService } from './modules/pharmacy/pharmacy.service';
import { ProceduresService } from './modules/procedures/procedures.service';
import { BillingService } from './modules/billing/billing.service';
import { TariffsService } from './modules/tariffs/tariffs.service';
import { TeleconsultationService } from './modules/teleconsultation/teleconsultation.service';
import { PortalService } from './modules/portal/portal.service';
import { NotificationsService } from './modules/notifications/notifications.service';
import { DocumentsService } from './modules/documents/documents.service';
import { ClinicalFormsService } from './modules/clinical-forms/clinical-forms.service';
import { FollowUpService } from './modules/follow-up/follow-up.service';
import { StaffService } from './modules/staff/staff.service';
import { BranchesService } from './modules/branches/branches.service';
import { ReportsService } from './modules/reports/reports.service';
import { ConsentService } from './modules/consent/consent.service';
import { TerminologyService } from './modules/terminology/terminology.service';
import { DoctorPortalService } from './modules/doctor-portal/doctor-portal.service';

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
  imports: [NotificationsModule, GovernanceModule, FilesModule, NumberingModule, AuditModule, CoreDocumentsModule, BrandingModule, JobsModule, RegionalModule, AccountingModule, InventoryModule, EventsModule, SearchModule, LocalizationModule, ReferenceDataModule, PrimitivesModule, MastersModule],
  controllers: [...featureControllers],
  providers: [
    ClinicMemoryStore,
    ClinicRepository,
    LabTestCatalogRepository,
    ClinicDashboardRepository,
    RoleTelemetryRepository,
    UnifiedDashboardRepository,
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
    LabTestCatalogRepository,
    ClinicDashboardRepository,
    RoleTelemetryRepository,
    UnifiedDashboardRepository,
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
