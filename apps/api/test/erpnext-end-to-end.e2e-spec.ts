/**
 * @fileoverview Complete End-to-End (E2E) Test Suite for ERPNext Core Modules:
 * 1. Assets (Capitalization, SL/DD Depreciation, Revaluations, Scrap/Sale Disposals, Movements)
 * 2. Projects (Projects, WBS Tasks, Activity Types, Timesheets, Commercial Invoicing)
 * 3. Quality Management (Inspection Templates, Readings, Auto-NCR, CAPA Verification)
 * 4. Regional (Compliance Profiles, Multi-Country Tax Engine, TDS Withholding, ZATCA TLV e-Invoicing)
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { AppModule } from '../src/app.module';

// ERPNext Domain Services
import { AssetsService } from '../src/modules/assets/assets.service';
import { ProjectsService } from '../src/modules/projects/projects.service';
import { QualityService } from '../src/modules/quality/quality.service';
import { RegionalService } from '../src/modules/regional/regional.service';

// Supporting Enterprise Services
import { MaintenanceService } from '../src/modules/maintenance/maintenance.service';
import { AccountingService } from '../src/modules/accounting/accounting.service';
import { SalesService } from '../src/modules/sales/sales.service';

describe('ERPNext Enterprise Modules End-to-End Integration Suite', () => {
  let app: INestApplication;

  let assetsService: AssetsService;
  let projectsService: ProjectsService;
  let qualityService: QualityService;
  let regionalService: RegionalService;
  let maintenanceService: MaintenanceService;
  let accountingService: AccountingService;
  let salesService: SalesService;

  const tenantId = `tenant_erpnext_${Date.now()}`;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();

    assetsService = moduleFixture.get<AssetsService>(AssetsService);
    projectsService = moduleFixture.get<ProjectsService>(ProjectsService);
    qualityService = moduleFixture.get<QualityService>(QualityService);
    regionalService = moduleFixture.get<RegionalService>(RegionalService);
    maintenanceService = moduleFixture.get<MaintenanceService>(MaintenanceService);
    accountingService = moduleFixture.get<AccountingService>(AccountingService);
    salesService = moduleFixture.get<SalesService>(SalesService);
  });

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  // ==========================================================================
  // LIFECYCLE 1: FIXED ASSETS LIFECYCLE & ACCOUNTING
  // ==========================================================================
  describe('Lifecycle 1: Fixed Asset Management (Acquisition -> Capitalization -> Depreciation -> Disposal)', () => {
    let categoryId: string;
    let assetId: string;
    let scheduleId: string;

    it('Step 1: Should configure Asset Category with useful life and straight-line depreciation', async () => {
      const category = await assetsService.createCategory(tenantId, {
        categoryName: 'High-Precision Robotics & CNC',
        depreciationMethod: 'STRAIGHT_LINE',
        usefulLifeMonths: 12,
      });

      expect(category.id).toBeDefined();
      expect(category.categoryName).toBe('High-Precision Robotics & CNC');
      categoryId = category.id;
    });

    it('Step 2: Should register Asset and capitalize into service with automated depreciation schedule', async () => {
      // Create asset via maintenance service
      const asset = await maintenanceService.createAsset(tenantId, {
        assetCode: `ROBOT-${Date.now()}`,
        assetName: '6-Axis Industrial Robotic Arm KUKA-KR-500',
        category: 'MACHINERY',
        purchaseDate: '2026-01-01',
        purchaseCost: 120000,
        salvageValue: 12000,
        usefulLifeMonths: 12,
      });
      assetId = asset.id;

      // Capitalize asset
      const capitalized = await assetsService.capitalizeAsset(tenantId, assetId, {});

      expect(capitalized.status).toBe('ACTIVE');
      expect(capitalized.schedulePeriods).toBe(12);

      // Verify schedules generated
      const schedules = await assetsService.listDepreciationSchedule(tenantId, assetId);
      expect(schedules).toHaveLength(12);
      // Monthly depreciation = (120,000 - 12,000) / 12 = 9,000
      expect(schedules[0].depreciationAmount).toBe(9000);
      expect(schedules[0].isPosted).toBe(false);
      scheduleId = schedules[0].id;
    });

    it('Step 3: Should post periodic depreciation entry to General Ledger', async () => {
      const schedule = await assetsService.postDepreciationSchedule(tenantId, scheduleId);
      expect(schedule.isPosted).toBe(true);
      expect(schedule.journalEntryId).toBeDefined();
      expect(schedule.depreciationAmount).toBe(9000);
    });

    it('Step 4: Should perform Asset Revaluation / Value Adjustment', async () => {
      const adjustment = await assetsService.adjustValue(tenantId, {
        assetId,
        adjustmentDate: '2026-06-01',
        adjustedValue: 145000,
        reason: 'Technological upgrade and market appreciation',
      });

      expect(adjustment.id).toBeDefined();
      expect(adjustment.adjustedValue).toBe(145000);
    });

    it('Step 5: Should dispose asset via Sale and post gain/loss accounting', async () => {
      const disposal = await assetsService.disposeAsset(tenantId, {
        assetId,
        disposalDate: '2026-10-18',
        disposalType: 'SALE',
        saleAmount: 110000,
      });

      expect(disposal.id).toBeDefined();
      expect(disposal.disposalType).toBe('SALE');
      expect(disposal.saleAmount).toBe(110000);
      expect(disposal.journalEntryId).toBeDefined();
    });

    it('Step 6: Should track Asset Location and Custodian Movement', async () => {
      const movement = await assetsService.transferAsset(tenantId, {
        assetId,
        toLocation: 'Warehouse 4 Logistics Staging',
        toCustodian: 'usr_logistics_manager',
        remarks: 'Relocated for packaging and buyer pickup',
      });

      expect(movement.id).toBeDefined();
      expect(movement.toLocation).toBe('Warehouse 4 Logistics Staging');
      expect(movement.toCustodian).toBe('usr_logistics_manager');
    });
  });

  // ==========================================================================
  // LIFECYCLE 2: PROJECT MANAGEMENT & COMMERCIAL BILLING
  // ==========================================================================
  describe('Lifecycle 2: Project Management (WBS Tasks, Dependencies, Timesheets & Billing)', () => {
    let projectId: string;
    let task1Id: string;
    let task2Id: string;
    let activityTypeId: string;
    let timesheetId: string;

    it('Step 1: Should create enterprise Project Master with billing rates and budget', async () => {
      const project = await projectsService.createProject(tenantId, {
        projectCode: `PRJ-AERO-${Date.now()}`,
        projectName: 'Autonomous Drone Flight Control System',
        customerId: 'cust_skyline_aero',
        startDate: '2026-03-01',
        totalBudget: 250000,
        billingRate: 160.00,
      });

      expect(project.id).toBeDefined();
      expect(project.projectName).toBe('Autonomous Drone Flight Control System');
      projectId = project.id;
    });

    it('Step 2: Should create WBS Tasks and establish Dependency Constraints', async () => {
      const task1 = await projectsService.createTask(tenantId, {
        projectId,
        taskName: 'Telemetry Sensor Fusion Architecture',
        isMilestone: false,
        expectedDurationDays: 10,
      });
      task1Id = task1.id;

      const task2 = await projectsService.createTask(tenantId, {
        projectId,
        taskName: 'Hardware-in-the-Loop Flight Simulation',
        isMilestone: true,
        expectedDurationDays: 15,
      });
      task2Id = task2.id;

      // Add Dependency: Task 2 depends on Task 1 (FINISH_TO_START)
      const dep = await projectsService.addDependency(tenantId, {
        predecessorTaskId: task1Id,
        successorTaskId: task2Id,
        dependencyType: 'FINISH_TO_START',
      });

      expect(dep.id).toBeDefined();
      expect(dep.predecessorTaskId).toBe(task1Id);
      expect(dep.successorTaskId).toBe(task2Id);
    });

    it('Step 3: Should configure Activity Type with billing and costing multipliers', async () => {
      const activity = await projectsService.createActivityType(tenantId, {
        activityName: 'Aerospace Systems Engineering',
        standardCostingRate: 95.00,
        standardBillingRate: 160.00,
      });

      expect(activity.id).toBeDefined();
      expect(activity.standardBillingRate).toBe(160.00);
      activityTypeId = activity.id;
    });

    it('Step 4: Should submit and approve billable Project Timesheet', async () => {
      const timesheet = await projectsService.submitTimesheet(tenantId, {
        timesheetCode: `TS-AERO-${Date.now()}`,
        projectId,
        employeeId: 'usr_lead_developer',
        startDate: '2026-04-05',
        endDate: '2026-04-10',
        entries: [
          {
            taskId: task1Id,
            activityTypeId,
            fromTime: '2026-04-06T09:00:00Z',
            toTime: '2026-04-06T17:00:00Z',
            hours: 16,
            isBillable: true,
          },
        ],
      });

      expect(timesheet.id).toBeDefined();
      expect(timesheet.totalBillableHours).toBe(16);
      expect(timesheet.totalBillableAmount).toBe(2560); // 16 hrs * 160
      expect(timesheet.status).toBe('SUBMITTED');
      timesheetId = timesheet.id;
    });

    it('Step 5: Should bill timesheet into commercial billing document / invoice', async () => {
      const billed = await projectsService.billTimesheet(tenantId, timesheetId);

      expect(billed.status).toBe('BILLED');
      expect(billed.billedAmount).toBe(2560);
      expect(billed.invoiceId).toBeDefined();
    });
  });

  // ==========================================================================
  // LIFECYCLE 3: QUALITY MANAGEMENT & INSPECTION (PASS / FAIL / NCR / CAPA)
  // ==========================================================================
  describe('Lifecycle 3: Quality Management (Inspection Template -> Readings -> NCR -> CAPA)', () => {
    let templateId: string;
    let inspectionId: string;
    let ncrId: string;
    let capaId: string;

    it('Step 1: Should configure Quality Inspection Template with numeric tolerances & qualitative tests', async () => {
      const template = await qualityService.createTemplate(tenantId, {
        templateCode: `QAT-BLADE-${Date.now()}`,
        templateName: 'Titanium High-Pressure Turbine Blade Precision Verification',
        itemCategory: 'AEROSPACE_TURBINE_COMPONENTS',
        parameters: [
          {
            parameterName: 'Blade Root Thickness',
            parameterType: 'NUMERIC',
            targetValue: 25.40,
            minTolerance: 25.35,
            maxTolerance: 25.45,
          },
          {
            parameterName: 'Fluorescent Penetrant Non-Destructive Crack Test',
            parameterType: 'PASS_FAIL',
            acceptanceCriteria: 'Zero micro-fractures under UV inspection',
          },
        ],
      });

      expect(template.id).toBeDefined();
      expect(template.parameters).toHaveLength(2);
      templateId = template.id;
    });

    it('Step 2: Should evaluate inspection readings and trigger rejection when tolerance exceeded', async () => {
      const inspection = await qualityService.createInspection(tenantId, {
        inspectionCode: `QI-AERO-${Date.now()}`,
        referenceType: 'PURCHASE_RECEIPT',
        referenceId: 'prec_batch_88192',
        itemId: 'itm_turbine_blade_ti',
        inspectorId: 'usr_quality_lead',
        sampleSize: 10,
      });

      expect(inspection.status).toBe('PENDING');

      const evaluated = await qualityService.submitReadings(tenantId, inspection.id, {
        readings: [
          {
            parameterName: 'Blade Root Thickness',
            readingValue: 25.55, // EXCEEDS max 25.45 -> FAIL
            testResult: 'FAIL',
            remarks: 'Thickness out of tolerance by +0.10mm',
          },
          {
            parameterName: 'Fluorescent Penetrant Non-Destructive Crack Test',
            testResult: 'PASS',
            remarks: 'No surface defects observed',
          },
        ],
      });

      expect(evaluated.id).toBeDefined();
      expect(evaluated.status).toBe('REJECTED');
      expect(evaluated.readings[0].testResult).toBe('FAIL');
      inspectionId = evaluated.id;
    });

    it('Step 3: Should log Non-Conformance Report (NCR) for defective batch', async () => {
      const ncr = await qualityService.createNcr(tenantId, {
        ncrCode: `NCR-${Date.now()}`,
        inspectionId,
        severity: 'CRITICAL',
        description: 'Titanium turbine blade batch exceeded dimensional root thickness threshold',
        defectiveQty: 10,
        disposition: 'RETURN_TO_VENDOR',
        rootCause: 'Supplier 5-axis CNC calibration drift',
      });

      expect(ncr.id).toBeDefined();
      expect(ncr.severity).toBe('CRITICAL');
      expect(ncr.status).toBe('OPEN');
      ncrId = ncr.id;
    });

    it('Step 4: Should formulate and verify Corrective & Preventive Action (CAPA)', async () => {
      const capa = await qualityService.createCapa(tenantId, {
        capaCode: `CAPA-${Date.now()}`,
        ncrId,
        actionType: 'CORRECTIVE',
        rootCauseAnalysis: 'Tool wear monitoring offset was inadequate',
        actionPlan: 'Mandate laser coordinate measuring machine (CMM) verification on supplier lot dispatch',
        assignedTo: 'usr_vendor_quality_engineer',
        dueDate: '2026-11-30',
      });

      expect(capa.id).toBeDefined();
      expect(capa.status).toBe('IN_PROGRESS');
      capaId = capa.id;

      // Verify CAPA implementation
      const verified = await qualityService.verifyCapa(tenantId, capaId, {
        verifiedBy: 'usr_qa_director',
        verificationNotes: 'Tool offset sensor threshold updated and validated on test coupon',
      });

      expect(verified.status).toBe('VERIFIED');
    });
  });

  // ==========================================================================
  // LIFECYCLE 4: REGIONAL COMPLIANCE, MULTI-COUNTRY TAX & E-INVOICING
  // ==========================================================================
  describe('Lifecycle 4: Regional Localization (Tax Engine, TDS Withholding & ZATCA/GST e-Invoices)', () => {
    it('Step 1: Should configure Indian and Middle East Compliance Profiles', async () => {
      const indiaProfile = await regionalService.createComplianceProfile(tenantId, {
        countryCode: 'IN',
        taxId: '27AABCU9603R1ZM',
        companyLegalName: 'Apex Aerospace Industrial Systems India Pvt Ltd',
        city: 'Pune',
        state: 'Maharashtra',
        postalCode: '411001',
        currency: 'INR',
      });

      expect(indiaProfile.countryCode).toBe('IN');
      expect(indiaProfile.currency).toBe('INR');

      const ksaProfile = await regionalService.createComplianceProfile(tenantId, {
        countryCode: 'SA',
        taxId: '310123456700003',
        companyLegalName: 'Al-Riyadh Aerospace Defense Equipment LLC',
        city: 'Riyadh',
        state: 'Riyadh Province',
        postalCode: '11564',
        currency: 'SAR',
      });

      expect(ksaProfile.countryCode).toBe('SA');
      expect(ksaProfile.currency).toBe('SAR');
    });

    it('Step 2: Should calculate India GST (Intra-state CGST+SGST vs Inter-state IGST)', async () => {
      // Intra-state (MH -> MH)
      const intra = await regionalService.calculateTax(tenantId, {
        countryCode: 'IN',
        subtotal: 500000,
        fromState: 'Maharashtra',
        toState: 'Maharashtra',
      });

      expect(intra.isInterState).toBe(false);
      expect(intra.taxLines).toHaveLength(2); // CGST 9% + SGST 9%
      expect(intra.totalTax).toBe(90000);
      expect(intra.grandTotal).toBe(590000);

      // Inter-state (MH -> Karnataka)
      const inter = await regionalService.calculateTax(tenantId, {
        countryCode: 'IN',
        subtotal: 500000,
        fromState: 'Maharashtra',
        toState: 'Karnataka',
      });

      expect(inter.isInterState).toBe(true);
      expect(inter.taxLines).toHaveLength(1); // IGST 18%
      expect(inter.totalTax).toBe(90000);
      expect(inter.grandTotal).toBe(590000);

      // Saudi Arabia (15% VAT)
      const ksa = await regionalService.calculateTax(tenantId, {
        countryCode: 'SA',
        subtotal: 100000,
      });
      expect(ksa.taxLines[0].rate).toBe(0.15);
      expect(ksa.totalTax).toBe(15000);
      expect(ksa.grandTotal).toBe(115000);
    });

    it('Step 3: Should evaluate Withholding Tax (TDS Section 194J) with threshold checking', async () => {
      await regionalService.createWithholdingRule(tenantId, {
        sectionCode: '194J',
        sectionName: 'Fees for Professional and Technical Services',
        rate: 0.10,
        thresholdAmount: 30000,
        glAccountId: 'acc_tds_194j_payable',
      });

      const calculation = await regionalService.calculateWithholding(tenantId, {
        sectionCode: '194J',
        billAmount: 80000,
        ytdAmount: 0,
      });

      expect(calculation.applicable).toBe(true);
      expect(calculation.rate).toBe(0.10);
      expect(calculation.whtAmount).toBe(8000);
      expect(calculation.netPayable).toBe(72000);
    });

    it('Step 4: Should generate compliant ZATCA TLV Base64 QR code and Indian GST IRN e-Invoices', async () => {
      // 1. Saudi Arabia ZATCA Phase 2 E-Invoice
      const zatca = await regionalService.generateEInvoice(tenantId, {
        invoiceId: `inv_ksa_${Date.now()}`,
        invoiceNumber: 'INV-KSA-2026-0042',
        issueDate: '2026-10-18T10:00:00Z',
        sellerName: 'Al-Riyadh Aerospace Defense Equipment LLC',
        sellerTaxId: '310123456700003',
        totalAmount: 115000.00,
        taxAmount: 15000.00,
        countryCode: 'SA',
      });

      expect(zatca.complianceStatus).toBe('COMPLIANT');
      expect(zatca.signedQrCode).toBeDefined();

      // Validate TLV binary format
      const tlvBuf = Buffer.from(zatca.signedQrCode, 'base64');
      expect(tlvBuf[0]).toBe(1); // Tag 1: Seller Name
      const nameLen = tlvBuf[1];
      const name = tlvBuf.slice(2, 2 + nameLen).toString('utf8');
      expect(name).toBe('Al-Riyadh Aerospace Defense Equipment LLC');

      // 2. India GST E-Invoice with 64-char IRN
      const indiaEInv = await regionalService.generateEInvoice(tenantId, {
        invoiceId: `inv_ind_${Date.now()}`,
        invoiceNumber: 'INV-IND-2026-0911',
        issueDate: '2026-10-18T10:00:00Z',
        sellerName: 'Apex Aerospace Industrial Systems India Pvt Ltd',
        sellerTaxId: '27AABCU9603R1ZM',
        totalAmount: 590000.00,
        taxAmount: 90000.00,
        countryCode: 'IN',
      });

      expect(indiaEInv.irnOrUuid).toHaveLength(64);
      expect(indiaEInv.complianceStatus).toBe('COMPLIANT');
      expect(indiaEInv.responsePayload.gstnAckNo).toBeDefined();
    });
  });
});
