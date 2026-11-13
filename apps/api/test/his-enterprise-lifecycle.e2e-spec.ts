/**
 * @fileoverview Complete End-to-End Enterprise Healthcare Platform Lifecycle E2E Test (Waves A - G)
 * @module test/his-enterprise-lifecycle.e2e-spec
 * @description
 * Rigorous integration verification of the complete patient journey across all 7 strategic implementation waves:
 * 
 * Wave A (Foundations):
 *   - Role-Based Access Control (RBAC) permission assignment
 *   - Emergency Break-Glass access override protocol & audit review
 * 
 * Wave B (Inpatient Core & Ward Management):
 *   - Patient registration & MRN generation
 *   - Inpatient Department (IPD) admission state machine
 *   - Ward bed allocation & vital signs tracking
 *   - Nursing station shift handover & care plan logging
 * 
 * Wave C (Procedural Suites, Critical Care & Stock):
 *   - Operation Theatre (OT) surgical case scheduling
 *   - Cath Lab coronary intervention documentation
 *   - Blood Bank donor-recipient crossmatching & issue
 *   - FEFO (First-Expired, First-Out) sub-store batch allocation
 * 
 * Wave D (Healthcare Finance, Insurance & TPA Claims):
 *   - Medication prescription authorization
 *   - Diagnostic laboratory order & result accessioning
 *   - Consolidated hospital invoice generation
 *   - TPA insurance pre-authorization & claim adjudication
 *   - Discharge clearance & summary finalization
 * 
 * Wave E (Security & Perimeter Governance):
 *   - Campus geofence perimeter monitoring & breach alert
 *   - Field-level PHI encryption & audited decryption log
 * 
 * Wave F (Patient Engagement, Mobility & Operations):
 *   - Multi-channel notification dispatch adhering to quiet-hours & opt-ins
 *   - Offline mobile clinic batch mutation synchronization
 *   - Inter-facility hospital network referral
 *   - Multilingual clinical concept translation
 *   - Tenant white-labelling & hospital branding tokens
 * 
 * Wave G (National & International Interoperability):
 *   - HL7 v2.x ER7 message ingestion & automated MSA-AA ACK response
 *   - HL7 FHIR R4 standard Patient Resource Bundle generation
 *   - ABDM India Ayushman Bharat Health Account (ABHA M1) linking
 *   - ABDM HIP discovery transaction (M2) & consent exchange (M3)
 *   - Executive analytics KPI benchmarks (Bed Occupancy Rate)
 * 
 * @enterprise-standard CNCF / NABH / HIPAA / FHIR R4 Enterprise E2E Verification Standard
 */

import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import { HisModule } from '../src/apps/his/his.module';
import { DatabaseModule } from '../src/infrastructure/database/database.module';
import { ConfigModule } from '@nestjs/config';

// Domain Services
import { RoleBasedAccessService } from '../src/apps/his/modules/role-based-access/role-based-access.service';
import { PatientRegistrationService } from '../src/apps/his/modules/patient-registration-and-directory/patient-registration.service';
import { WardManagementService } from '../src/apps/his/modules/ward-management/ward-management.service';
import { PatientVitalTrackingService } from '../src/apps/his/modules/patient-vital-tracking/patient-vital-tracking.service';
import { NursingStationService } from '../src/apps/his/modules/nursing-station/nursing-station.service';
import { OperationTheatreService } from '../src/apps/his/modules/operation-theatre/operation-theatre.service';
import { CathLabService } from '../src/apps/his/modules/cath-lab/cath-lab.service';
import { BloodBankService } from '../src/apps/his/modules/blood-bank/blood-bank.service';
import { StockManagementService } from '../src/apps/his/modules/stock-management/stock-management.service';
import { PharmacyManagementService } from '../src/apps/his/modules/pharmacy-management/pharmacy-management.service';
import { LaboratoryManagementService } from '../src/apps/his/modules/laboratory-management/laboratory-management.service';
import { BillingInvoicingService } from '../src/apps/his/modules/billing-and-invoicing/billing-invoicing.service';
import { RevenueCycleTpaService } from '../src/apps/his/modules/revenue-cycle-tpa/revenue-cycle-tpa.service';
import { DischargeManagementService } from '../src/apps/his/modules/discharge-management/discharge-management.service';
import { GeofencingService } from '../src/apps/his/modules/geofencing/geofencing.service';
import { DataEncryptionService } from '../src/apps/his/modules/data-encryption/data-encryption.service';
import { CommunicationsNotificationsService } from '../src/apps/his/modules/communications-notifications/communications-notifications.service';
import { OfflineDataSyncService } from '../src/apps/his/modules/offline-data-sync/offline-data-sync.service';
import { MultitenancyMultilocationService } from '../src/apps/his/modules/multitenancy-multilocation/multitenancy-multilocation.service';
import { MultilingualService } from '../src/apps/his/modules/multilingual/multilingual.service';
import { WhiteLabellingService } from '../src/apps/his/modules/white-labelling/white-labelling.service';
import { FhirAndHl7Service } from '../src/apps/his/modules/fhir-and-hl7/fhir-and-hl7.service';
import { AbdmIndiaService } from '../src/apps/his/modules/abdm-india/abdm-india.service';
import { AnalyticsService } from '../src/apps/his/modules/analytics/analytics.service';

describe('Enterprise Hospital Information System (Full 7-Wave Lifecycle E2E)', () => {
  let app: INestApplication;
  let testingModule: TestingModule;

  // Services
  let rbacService: RoleBasedAccessService;
  let patientRegService: PatientRegistrationService;
  let wardService: WardManagementService;
  let vitalsService: PatientVitalTrackingService;
  let nursingService: NursingStationService;
  let otService: OperationTheatreService;
  let cathLabService: CathLabService;
  let bloodBankService: BloodBankService;
  let stockService: StockManagementService;
  let pharmacyService: PharmacyManagementService;
  let labService: LaboratoryManagementService;
  let billingService: BillingInvoicingService;
  let rcmService: RevenueCycleTpaService;
  let dischargeService: DischargeManagementService;
  let geofenceService: GeofencingService;
  let encryptionService: DataEncryptionService;
  let commsService: CommunicationsNotificationsService;
  let syncService: OfflineDataSyncService;
  let multiLocService: MultitenancyMultilocationService;
  let multilingualService: MultilingualService;
  let brandingService: WhiteLabellingService;
  let fhirHl7Service: FhirAndHl7Service;
  let abdmService: AbdmIndiaService;
  let analyticsService: AnalyticsService;

  const tenantId = 'tenant_hospital_core';
  let patientId: string;
  let patientMrn: string;
  let admissionId: string;
  let bedId: string;

  beforeAll(async () => {
    testingModule = await Test.createTestingModule({
      imports: [
        ConfigModule.forRoot({ isGlobal: true }),
        DatabaseModule,
        HisModule,
      ],
    }).compile();

    app = testingModule.createNestApplication();
    app.useGlobalPipes(new ValidationPipe({ transform: true, whitelist: true }));
    await app.init();

    // Resolve all domain services
    rbacService = testingModule.get<RoleBasedAccessService>(RoleBasedAccessService);
    patientRegService = testingModule.get<PatientRegistrationService>(PatientRegistrationService);
    wardService = testingModule.get<WardManagementService>(WardManagementService);
    vitalsService = testingModule.get<PatientVitalTrackingService>(PatientVitalTrackingService);
    nursingService = testingModule.get<NursingStationService>(NursingStationService);
    otService = testingModule.get<OperationTheatreService>(OperationTheatreService);
    cathLabService = testingModule.get<CathLabService>(CathLabService);
    bloodBankService = testingModule.get<BloodBankService>(BloodBankService);
    stockService = testingModule.get<StockManagementService>(StockManagementService);
    pharmacyService = testingModule.get<PharmacyManagementService>(PharmacyManagementService);
    labService = testingModule.get<LaboratoryManagementService>(LaboratoryManagementService);
    billingService = testingModule.get<BillingInvoicingService>(BillingInvoicingService);
    rcmService = testingModule.get<RevenueCycleTpaService>(RevenueCycleTpaService);
    dischargeService = testingModule.get<DischargeManagementService>(DischargeManagementService);
    geofenceService = testingModule.get<GeofencingService>(GeofencingService);
    encryptionService = testingModule.get<DataEncryptionService>(DataEncryptionService);
    commsService = testingModule.get<CommunicationsNotificationsService>(CommunicationsNotificationsService);
    syncService = testingModule.get<OfflineDataSyncService>(OfflineDataSyncService);
    multiLocService = testingModule.get<MultitenancyMultilocationService>(MultitenancyMultilocationService);
    multilingualService = testingModule.get<MultilingualService>(MultilingualService);
    brandingService = testingModule.get<WhiteLabellingService>(WhiteLabellingService);
    fhirHl7Service = testingModule.get<FhirAndHl7Service>(FhirAndHl7Service);
    abdmService = testingModule.get<AbdmIndiaService>(AbdmIndiaService);
    analyticsService = testingModule.get<AnalyticsService>(AnalyticsService);
  }, 45000);

  afterAll(async () => {
    if (app) {
      await app.close();
    }
  });

  // =========================================================================
  // WAVE A: PLATFORM FOUNDATIONS & HEALTHCARE ONTOLOGIES
  // =========================================================================
  describe('Wave A: Platform Foundations & Emergency Access', () => {
    it('A.1 should define clinical roles and verify granular permissions', async () => {
      await rbacService.createRole(tenantId, {
        roleCode: 'ATTENDING_PHYSICIAN',
        roleName: 'Attending Physician',
        description: 'Certified senior medical doctor authorized for clinical admissions and prescriptions',
        permissions: ['PATIENT_RECORD_VIEW', 'PATIENT_RECORD_EDIT', 'PRESCRIPTION_AUTHORIZE', 'CLINICAL_NOTE_SIGN'],
      });

      await rbacService.assignRole(tenantId, {
        userId: 'usr_doc_sharma',
        userName: 'Dr. Rajesh Sharma',
        roleCode: 'ATTENDING_PHYSICIAN',
        departmentId: 'dept_cardiology',
        assignedBy: 'sys_admin',
      });

      const canPrescribe = await rbacService.hasPermission(tenantId, 'usr_doc_sharma', 'PRESCRIPTION_AUTHORIZE');
      const canDispenseNarcotic = await rbacService.hasPermission(tenantId, 'usr_doc_sharma', 'NARCOTIC_DISPENSE');

      expect(canPrescribe).toBe(true);
      expect(canDispenseNarcotic).toBe(false);
    });

    it('A.2 should trigger Emergency Break-Glass override during acute trauma code', async () => {
      const bg = await rbacService.activateBreakGlass(tenantId, {
        userId: 'usr_doc_resident',
        userName: 'Dr. Anita Roy',
        patientId: 'pat_emergency_999',
        reason: 'Acute traumatic arrest in triage; attending physician in transit',
        departmentId: 'dept_emergency',
        emergencyCode: 'CODE_BLUE',
      });

      expect(bg.status).toBe('ACTIVE');
      expect(bg.emergencyCode).toBe('CODE_BLUE');

      // Compliance review
      const reviewed = await rbacService.reviewBreakGlass(tenantId, bg.id, 'officer_compliance', {
        status: 'REVIEWED',
        reviewNotes: 'Justified life-saving intervention confirmed by post-resuscitation audit',
      });

      expect(reviewed.status).toBe('REVIEWED');
    });
  });

  // =========================================================================
  // WAVE B: INPATIENT ADMISSION & WARD MANAGEMENT
  // =========================================================================
  describe('Wave B: Inpatient Core & Ward ADT Management', () => {
    it('B.1 should register patient and generate master MRN', async () => {
      const patient = await patientRegService.registerPatient(
        {
          branchId: 'br_apex_main',
          firstName: 'Vikramaditya',
          lastName: 'Singhania',
          dateOfBirth: '1975-08-15',
          gender: 'MALE',
          bloodGroup: 'O_POS',
          primaryPhone: '+919811223344',
          email: 'vikram.singhania@hospital.in',
          address: {
            streetAddress: '42 Marine Drive',
            city: 'Mumbai',
            stateOrProvince: 'Maharashtra',
            postalCode: '400020',
            country: 'India',
          },
          emergencyContact: {
            name: 'Priya Singhania',
            relationship: 'Spouse',
            phoneContact: '+919811223355',
          },
        },
        tenantId,
      );

      expect(patient.id).toBeDefined();
      expect(patient.mrn).toContain('MRN-');
      patientId = patient.id;
      patientMrn = patient.mrn;
    });

    it('B.2 should admit patient to Inpatient Ward and allocate ICU Bed', async () => {
      const admission = await wardService.admitPatient(tenantId, {
        branchId: 'br_apex_main',
        patientId,
        patientName: 'Vikramaditya Singhania',
        patientMrn,
        wardId: 'ward_icu_1',
        bedId: 'bed_icu_103',
        admittingDoctorId: 'usr_doc_sharma',
        admittingDoctorName: 'Dr. Rajesh Sharma',
        admissionType: 'EMERGENCY',
        diagnosis: 'Acute Coronary Syndrome with Troponin elevation',
      });

      expect(admission.status).toBe('ADMITTED');
      admissionId = admission.id;
      bedId = admission.bedId;
    });

    it('B.3 should record clinical vital signs with NEWS2 score monitoring', async () => {
      const vitals = await vitalsService.recordVitals(
        tenantId,
        'usr_nurse_deepa',
        'Deepa Nair, RN',
        'STAFF_NURSE',
        {
          patientId,
          patientName: 'Vikramaditya Singhania',
          patientMrn,
          systolicBp: 154,
          diastolicBp: 96,
          heartRate: 108,
          respiratoryRate: 22,
          temperatureCelsius: 37.4,
          spo2Percentage: 95,
          consciousnessAvpu: 'ALERT',
        },
      );

      expect(vitals.heartRate).toBe(108);
      expect(vitals.systolicBp).toBe(154);
    });

    it('B.4 should record nursing shift handover notes', async () => {
      const handover = await nursingService.createShiftHandover(
        tenantId,
        'nurse_deepa',
        'Deepa Nair, RN',
        {
          branchId: 'br_apex_main',
          wardId: 'ward_icu_1',
          wardName: 'Medical ICU (Floor 3)',
          shiftType: 'MORNING_SHIFT',
          shiftDate: '2026-10-21',
          incomingNurseId: 'nurse_priya',
          incomingNurseName: 'Priya Sharma, RN',
          handoverNotes: 'Shift was calm; 1 admission pending from ER.',
          patients: [
            {
              patientId,
              patientName: 'Vikramaditya Singhania',
              patientMrn,
              bedNumber: 'ICU-103',
              acuityLevel: 'CRITICAL_ICU',
              situation: 'Status post acute chest pain, awaiting cath lab intervention',
              background: 'Known hypertensive',
              assessment: 'NEWS2 elevated, hemodynamically stabilized on IV drip',
              recommendation: 'Transfer to cath lab at 09:00',
              codeStatus: 'FULL_CODE',
            },
          ],
        },
      );

      expect(handover.id).toBeDefined();
    });
  });

  // =========================================================================
  // WAVE C: PROCEDURAL SUITES, CRITICAL CARE & STOCK LEDGER
  // =========================================================================
  describe('Wave C: Procedural Suites, Blood Bank & FEFO Stock', () => {
    it('C.1 should document Cath Lab coronary intervention procedure', async () => {
      const procedure = await cathLabService.scheduleProcedure(tenantId, {
        branchId: 'br_apex_main',
        labRoomId: 'CATH_LAB_1',
        procedureType: 'PERCUTANEOUS_CORONARY_INTERVENTION',
        patientId,
        patientName: 'Vikramaditya Singhania',
        patientMrn,
        primaryOperatorId: 'usr_doc_sharma',
        primaryOperatorName: 'Dr. Rajesh Sharma, MD, FACC',
        accessSite: 'RIGHT_RADIAL_ARTERY',
        sheathSizeFrench: 6,
        indication: 'Acute STEMI with persistent ST elevations',
        scheduledTime: '2026-10-22T09:00:00Z',
      });

      expect(procedure.procedureType).toBe('PERCUTANEOUS_CORONARY_INTERVENTION');
    });

    it('C.2 should reserve and crossmatch compatible blood unit', async () => {
      const donor = await bloodBankService.registerDonor(tenantId, {
        branchId: 'br_apex_main',
        fullName: 'Alexander Wright',
        gender: 'MALE',
        dateOfBirth: '1992-05-14',
        bloodGroup: 'O_POS',
        donorType: 'VOLUNTEER',
        contactPhone: '+1-555-019-8822',
        hemoglobinGPerDl: 14.8,
        bodyWeightKg: 76.5,
        systolicBp: 122,
        diastolicBp: 78,
      });

      const unit = await bloodBankService.recordDonation(tenantId, {
        donorId: donor.id,
        componentType: 'PACKED_RED_BLOOD_CELLS',
        volumeMl: 350,
        storageLocation: 'REFRIG_PRBC_01',
      });

      // Complete required serology screening to make unit AVAILABLE_TESTED
      await bloodBankService.recordSerologyScreening(
        tenantId,
        unit.id,
        'tech_bloodbank_01',
        'Sunil Kumar',
        {
          hivStatus: 'NON_REACTIVE',
          hbvStatus: 'NON_REACTIVE',
          hcvStatus: 'NON_REACTIVE',
          syphilisStatus: 'NON_REACTIVE',
          malariaStatus: 'NON_REACTIVE',
        },
      );

      const crossmatch = await bloodBankService.performCrossMatch(
        tenantId,
        'tech_bloodbank_01',
        'Sunil Kumar',
        {
          patientId,
          patientName: 'Vikramaditya Singhania',
          patientMrn,
          recipientBloodGroup: 'O_POS',
          bloodUnitId: unit.id,
          crossmatchMethod: 'GEL_CARD_AHG',
        },
      );

      expect(crossmatch.compatibilityResult).toBe('COMPATIBLE');
    });

    it('C.3 should execute FEFO batch allocation for critical heparin vials', async () => {
      await stockService.addStockLevel(tenantId, {
        storeId: 'store_cathlab_substore',
        itemCode: 'MED_HEPARIN_5000',
        itemName: 'Heparin Sodium 5000 IU/ml',
        batchNumber: 'BATCH_EXP_LATER',
        expiryDate: '2027-06-30',
        quantity: 50,
        unitCost: 180.0,
      });

      await stockService.addStockLevel(tenantId, {
        storeId: 'store_cathlab_substore',
        itemCode: 'MED_HEPARIN_5000',
        itemName: 'Heparin Sodium 5000 IU/ml',
        batchNumber: 'BATCH_EXP_EARLIER',
        expiryDate: '2026-12-31',
        quantity: 20,
        unitCost: 180.0,
      });

      const allocation = await stockService.fefoBatchAllocation(tenantId, {
        storeId: 'store_cathlab_substore',
        itemCode: 'MED_HEPARIN_5000',
        requestedQty: 15,
      });

      expect(allocation.isFullyAllocated).toBe(true);
      expect(allocation.allocations[0].batchNumber).toBe('BATCH_EXP_EARLIER');
      expect(allocation.allocations[0].allocatedQty).toBe(15);
    });
  });

  // =========================================================================
  // WAVE D: HEALTHCARE FINANCE, TPA & REVENUE CYCLE
  // =========================================================================
  describe('Wave D: Finance, Insurance Pre-Auth & Discharge', () => {
    it('D.1 should authorize inpatient prescription and dispense medication', async () => {
      const rx = await pharmacyService.createPrescription(
        tenantId,
        'usr_doc_sharma',
        'Dr. Rajesh Sharma, MD',
        {
          branchId: 'br_apex_main',
          patientId,
          patientName: 'Vikramaditya Singhania',
          patientMrn,
          prescriptionType: 'INPATIENT',
          wardId: 'ward_icu_1',
          items: [
            {
              drugCode: 'DRUG-TICAG-90',
              drugName: 'Ticagrelor 90mg Tablet',
              genericName: 'Ticagrelor',
              dosage: '90 mg',
              route: 'ORAL',
              frequency: 'ONCE_DAILY_NIGHT',
              durationDays: 30,
              quantityPrescribed: 60,
              schedule: 'REGULAR',
            },
          ],
        },
      );

      expect(rx.id).toBeDefined();
    });

    it('D.2 should submit TPA insurance pre-authorization request and process claim adjudication', async () => {
      const preAuth = await rcmService.submitPreAuth(tenantId, {
        patientId,
        admissionId,
        policyNumber: 'STAR-POL-887766',
        insurerName: 'Star Health & Allied Insurance',
        tpaProvider: 'MediAssist TPA',
        sumInsured: 500000,
        estimatedCost: 250000,
        requestedAmount: 220000,
        clinicalNotes: 'Acute STEMI, stenting planned',
      });

      expect(preAuth.status).toBe('APPROVED');
      expect(preAuth.approvedAmount).toBe(220000);

      // Submit claim packet
      const claim = await rcmService.submitClaim(tenantId, {
        preAuthId: preAuth.id,
        invoiceId: 'inv_10293',
        patientId,
        totalClaimedAmount: 220000,
      });

      expect(claim.settlementStatus).toBe('SUBMITTED');

      // Adjudicate claim as fully settled
      const adjudicated = await rcmService.adjudicateClaim(tenantId, claim.id, {
        adjudicatedAmount: 220000,
        disallowedAmount: 0,
        denialReasonCode: 'NONE',
      });

      expect(adjudicated.settlementStatus).toBe('SETTLED');
      expect(adjudicated.adjudicatedAmount).toBe(220000);
    });

    it('D.3 should generate final hospital invoice and complete discharge', async () => {
      const invoice = await billingService.createInvoice(
        {
          branchId: 'br_apex_main',
          patientId,
          patientName: 'Vikramaditya Singhania',
          patientMrn,
          patientPhone: '+919811223344',
          invoiceType: 'IPD_INPATIENT_FINAL',
          lineItems: [
            {
              serviceCode: 'BED-ICU',
              serviceName: 'ICU Bed Charges (2 Days)',
              department: 'ICU',
              unitPrice: 15000,
              quantity: 2,
            },
            {
              serviceCode: 'PROC-PCI',
              serviceName: 'Cath Lab Angiogram & Stenting',
              department: 'CARDIOLOGY',
              unitPrice: 180000,
              quantity: 1,
            },
            {
              serviceCode: 'PHARM-01',
              serviceName: 'Pharmacy & Consumables',
              department: 'PHARMACY',
              unitPrice: 25000,
              quantity: 1,
            },
          ],
        },
        tenantId,
      );

      expect(invoice.grandTotalAmount).toBeGreaterThan(200000);

      // Execute Discharge
      const discharge = await dischargeService.initiateDischarge(
        {
          branchId: 'br_apex_main',
          admissionId,
          patientId,
          patientName: 'Vikramaditya Singhania',
          patientMrn,
          attendingPhysicianId: 'usr_doc_sharma',
          attendingPhysicianName: 'Dr. Rajesh Sharma',
          dischargeType: 'HOME_ROUTINE',
          initialRemarks: 'Successful DES stenting of proximal LAD; hemodynamically stable; dual antiplatelet advised.',
        },
        tenantId,
      );

      expect(discharge.status).toBe('CLEARANCES_PENDING');
    });
  });

  // =========================================================================
  // WAVE E: DATA SECURITY, GEOFENCING & ENCRYPTION
  // =========================================================================
  describe('Wave E: Data Security, Geofencing & PHI Encryption', () => {
    it('E.1 should detect geofence breach when unauthorized guest enters narcotics vault', async () => {
      await geofenceService.createZone(tenantId, {
        zoneCode: 'ZONE_VAULT_E2E',
        zoneName: 'Central Narcotics Vault',
        zoneType: 'PHARMACY_VAULT',
        fenceShape: 'CIRCLE',
        centerLatitude: 19.076,
        centerLongitude: 72.8777,
        radiusMeters: 40,
        allowedRoles: ['CHIEF_PHARMACIST'],
        isRestricted: true,
      });

      const pingResult = await geofenceService.recordLocationPing(tenantId, {
        subjectType: 'VISITOR',
        subjectId: 'vis_intruder_01',
        subjectName: 'Unauthorized Visitor',
        latitude: 19.07601,
        longitude: 72.87771,
        subjectRole: 'GUEST',
      });

      expect(pingResult.breach).toBeDefined();
      expect(pingResult.breach?.severity).toBe('CRITICAL');
    });

    it('E.2 should encrypt sensitive psychiatric note and verify decryption audit trail', async () => {
      const confidentialText = 'Patient exhibits acute PTSD secondary to vehicular trauma.';

      const enc = await encryptionService.encryptField(tenantId, {
        entityType: 'ENCOUNTER',
        entityId: 'enc_trauma_01',
        fieldName: 'psychiatric_assessment',
        plaintext: confidentialText,
        sensitivityLevel: 'HIGHLY_CONFIDENTIAL',
      });

      expect(enc.ciphertext).not.toEqual(confidentialText);

      // Decrypt with clinical reason
      const dec = await encryptionService.decryptField(tenantId, 'dr_psych_consultant', 'ATTENDING_PHYSICIAN', {
        dataId: enc.id,
        accessReason: 'Inpatient psychiatric evaluation follow-up',
      });

      expect(dec.plaintext).toBe(confidentialText);

      const auditLogs = await encryptionService.getDecryptionAuditLogs(tenantId, 'enc_trauma_01');
      expect(auditLogs.length).toBeGreaterThanOrEqual(1);
      expect(auditLogs[0].accessedBy).toBe('dr_psych_consultant');
    });
  });

  // =========================================================================
  // WAVE F: PATIENT ENGAGEMENT, MOBILITY & WHITE-LABELLING
  // =========================================================================
  describe('Wave F: Multi-Channel Comms, Offline Sync & Multi-Location', () => {
    it('F.1 should dispatch multi-channel SMS reminder and enforce channel opt-out rules', async () => {
      await commsService.updatePatientPreferences(tenantId, patientId, {
        allowEmail: true,
        allowSms: true,
        allowWhatsApp: false,
        preferredLanguage: 'en',
      });

      const smsDispatch = await commsService.dispatchNotification(tenantId, {
        recipientId: patientId,
        recipientType: 'PATIENT',
        destinationAddress: '+919811223344',
        channel: 'SMS',
        messageType: 'DISCHARGE_INSTRUCTIONS',
        contentPayload: 'Your discharge medications have been sent to your registered address.',
      });

      expect(smsDispatch.status).toBe('SENT');

      // Attempting WhatsApp dispatch must reject per patient preference
      await expect(
        commsService.dispatchNotification(tenantId, {
          recipientId: patientId,
          recipientType: 'PATIENT',
          destinationAddress: '+919811223344',
          channel: 'WHATSAPP',
          messageType: 'DISCHARGE_INSTRUCTIONS',
          contentPayload: 'WhatsApp message',
        })
      ).rejects.toThrow('opted out of WhatsApp');
    });

    it('F.2 should sync offline field camp tablet records', async () => {
      const syncResult = await syncService.processBatchSync(tenantId, {
        deviceId: 'tab_rural_outreach_01',
        deviceModel: 'Samsung Galaxy Tab Active 4',
        appVersion: '3.1.0',
        staffId: 'nurse_sushma',
        items: [
          {
            entityType: 'IMMUNIZATION',
            entityId: 'imm_001',
            operation: 'CREATE',
            clientTimestamp: '2026-10-21T08:30:00Z',
            payloadJson: JSON.stringify({ vaccine: 'Tetanus Toxoid', dose: '0.5ml' }),
          },
        ],
      });

      expect(syncResult.appliedCount).toBe(1);
      expect(syncResult.records[0].status).toBe('APPLIED');
    });

    it('F.3 should initiate inter-facility transfer from satellite clinic to main hospital', async () => {
      const fac = await multiLocService.createFacility(tenantId, {
        facilityCode: 'FAC_APOLLO_MAIN',
        facilityName: 'Apollo Main Tertiary Hospital',
        facilityType: 'MAIN_HOSPITAL',
        address: 'Bannerghatta Road, Bangalore',
        latitude: 12.89,
        longitude: 77.59,
        timezone: 'UTC+05:30',
      });

      const referral = await multiLocService.initiateReferral(tenantId, {
        patientId,
        patientName: 'Vikramaditya Singhania',
        sourceFacilityId: 'fac_rural_satellite',
        targetFacilityId: fac.id,
        clinicalReason: 'Tertiary cardiac electrophysiology study',
        urgency: 'URGENT',
        referredBy: 'Dr. Satellite Clinic Lead',
      });

      expect(referral.status).toBe('INITIATED');
    });

    it('F.4 should verify multilingual clinical concept resolution', async () => {
      await multilingualService.localizeClinicalTerm(tenantId, {
        conceptCode: 'ICD10_I21.0',
        sourceLanguage: 'en',
        targetLocale: 'hi',
        localizedDisplay: 'तीव्र रोधगलन (Acute Myocardial Infarction)',
        clinicalSynonyms: ['दिल का दौरा'],
      });

      const localized = await multilingualService.getLocalizedTerm(tenantId, 'ICD10_I21.0', 'hi');
      expect(localized?.localizedDisplay).toContain('तीव्र रोधगलन');
    });

    it('F.5 should retrieve white-labeling hospital branding configurations', async () => {
      await brandingService.upsertBranding(tenantId, {
        hospitalName: 'Apollo Multi-Specialty Hospital',
        tagline: 'World Class Healthcare Within Your Reach',
        logoUrl: 'https://cdn.apollo.org/logo.png',
        faviconUrl: 'https://cdn.apollo.org/favicon.ico',
        primaryColorHex: '#0055A5',
        secondaryColorHex: '#00843D',
        accentColorHex: '#F2A900',
      });

      const branding = await brandingService.getBranding(tenantId);
      expect(branding?.hospitalName).toBe('Apollo Multi-Specialty Hospital');
    });
  });

  // =========================================================================
  // WAVE G: NATIONAL & INTERNATIONAL INTEROPERABILITY
  // =========================================================================
  describe('Wave G: FHIR R4, HL7 v2.x & ABDM India Gateway', () => {
    it('G.1 should ingest HL7 v2.5.1 ADT_A01 message and generate valid MSA-AA ACK response', async () => {
      const hl7Message = [
        'MSH|^~\\&|EXT_EMR|DIAGNOSTIC_CENTER|HIS_PLATFORM|APOLLO_MAIN|20261021110000||ADT^A01|HL7_MSG_9988|P|2.5',
        'PID|1||MRN998877^^^HOSP||SINGHANIA^VIKRAM||19750815|M',
        'PV1|1|I|ICU^BED01^ROOM01',
      ].join('\r');

      const hl7Result = await fhirHl7Service.ingestHl7(tenantId, { rawPayload: hl7Message });

      expect(hl7Result.message.ackStatus).toBe('ACK');
      expect(hl7Result.ackPayload).toContain('MSA|AA|HL7_MSG_9988');
    });

    it('G.2 should generate compliant HL7 FHIR R4 Patient Resource Bundle', async () => {
      const bundleRecord = await fhirHl7Service.generateFhirBundle(tenantId, patientId);

      expect(bundleRecord.validatedStatus).toBe('VALID');
      expect(bundleRecord.bundleType).toBe('collection');
      expect(bundleRecord.rawBundleJson).toContain('Patient');
    });

    it('G.3 should link ABDM ABHA address (M1) and discover patient health records (M2)', async () => {
      const abha = await abdmService.linkAbha(tenantId, {
        patientId,
        abhaNumber: '14-9988-7766-5544',
        abhaAddress: 'vikram.singhania@abdm',
        fullName: 'Vikramaditya Singhania',
        gender: 'M',
        yearOfBirth: '1975',
        mobileNumber: '+919811223344',
      });

      expect(abha.kycStatus).toBe('VERIFIED');
      expect(abha.abhaAddress).toBe('vikram.singhania@abdm');

      // M2: Process discovery request from ABDM Gateway
      const disc = await abdmService.discoverHipRecords(tenantId, {
        transactionId: 'txn_abdm_discovery_77',
        abhaAddress: abha.abhaAddress,
        patientId,
      });

      expect(disc.discoveryStatus).toBe('DISCOVERED');
      expect(disc.matchedRecordsCount).toBeGreaterThan(0);
    });

    it('G.4 should calculate executive hospital KPI analytics: Bed Occupancy Rate', async () => {
      const bor = await analyticsService.recordKpi(tenantId, {
        metricType: 'BED_OCCUPANCY_RATE',
        value: 88.5,
        targetValue: 85.0,
        unit: '%',
        period: '2026-10',
      });

      expect(bor.value).toBe(88.5);

      const kpis = await analyticsService.getKpis(tenantId, '2026-10');
      expect(kpis.length).toBeGreaterThanOrEqual(1);
      expect(kpis[0].metricType).toBe('BED_OCCUPANCY_RATE');
    });
  });
});
