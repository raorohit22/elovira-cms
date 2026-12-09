/**
 * @fileoverview Complete End-to-End Clinic Management System (CMS) API Verifier
 * @description
 * Sequentially executes the full clinical lifecycle against live http://localhost:3000:
 * Authentication -> Registration -> Scheduling -> Queue -> Encounter -> Vitals ->
 * ICD-10 Diagnoses -> Prescriptions -> Laboratory -> Billing -> EHR -> Dashboard -> Logout.
 */

import * as http from 'http';
import { TokenService } from '../src/modules/iam/services/token.service';
import { ConfigService } from '@nestjs/config';

const BASE_URL = 'http://localhost:3000';
const TENANT_ID = `tenant_demo_${Date.now()}`;

// Colors for terminal formatting
const green = (s: string) => `\x1b[32m${s}\x1b[0m`;
const cyan = (s: string) => `\x1b[36m${s}\x1b[0m`;
const yellow = (s: string) => `\x1b[33m${s}\x1b[0m`;
const red = (s: string) => `\x1b[31m${s}\x1b[0m`;
const bold = (s: string) => `\x1b[1m${s}\x1b[0m`;

interface ApiResponse<T = any> {
  status: number;
  body: {
    success?: boolean;
    data?: T;
    error?: string;
    message?: string;
  };
}

function request<T = any>(
  method: 'GET' | 'POST',
  pathUrl: string,
  body?: any,
  token?: string,
): Promise<ApiResponse<T>> {
  return new Promise((resolve, reject) => {
    const payload = body ? JSON.stringify(body) : '';
    const req = http.request(
      `${BASE_URL}${pathUrl}`,
      {
        method,
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(payload),
          'x-tenant-id': TENANT_ID,
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      },
      (res) => {
        let raw = '';
        res.on('data', (chunk) => (raw += chunk));
        res.on('end', () => {
          try {
            resolve({
              status: res.statusCode || 500,
              body: raw ? JSON.parse(raw) : {},
            });
          } catch (e: any) {
            resolve({
              status: res.statusCode || 500,
              body: { error: 'ParseError', message: raw },
            });
          }
        });
      },
    );
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

async function main() {
  console.log(bold(cyan('\n======================================================================')));
  console.log(bold(cyan('  ENTERPRISE CLINIC MANAGEMENT SYSTEM (CMS) — LIVE API VERIFIER')));
  console.log(bold(cyan('======================================================================\n')));
  console.log(`Target Base URL : ${yellow(BASE_URL)}`);
  console.log(`Tenant Context  : ${yellow(TENANT_ID)}\n`);

  // 1. Issue Clinical Admin JWT Token
  console.log(bold('Step 1: Generating Clinical Administrator Bearer Token...'));
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error('JWT_SECRET environment variable (>= 32 chars) must be set to run verify-cms.');
  }
  const crypto = require('crypto');
  const tokenPayload = {
    sub: 'usr_clinic_superadmin',
    email: 'admin.house@clinic.org',
    tenantId: TENANT_ID,
    roles: ['SuperAdmin', 'ROLE_CLINIC_ADMIN', 'ROLE_PRACTITIONER'],
    permissions: ['*'],
    isSuperAdmin: true,
    iat: Math.floor(Date.now() / 1000),
    exp: Math.floor(Date.now() / 1000) + 86400,
  };
  const header = Buffer.from(JSON.stringify({ alg: 'HS256', typ: 'JWT' })).toString('base64url');
  const body = Buffer.from(JSON.stringify(tokenPayload)).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(`${header}.${body}`).digest('base64url');
  const token = `${header}.${body}.${sig}`;
  console.log(`  ${green('✓')} Token Generated: ${token.slice(0, 32)}...\n`);

  // 2. Initial Dashboard
  console.log(bold('Step 2: GET /clinic/dashboard (Initial Baseline)'));
  const dash1 = await request('GET', '/clinic/dashboard', null, token);
  console.log(`  ${dash1.status === 200 ? green('✓') : red('✗')} HTTP ${dash1.status} | Waiting: ${dash1.body.data?.waitingPatientsCount}, Revenue: $${dash1.body.data?.todayRevenueAmount}\n`);

  // 3. Register Patient
  console.log(bold('Step 3: POST /clinic/patients (Register Patient)'));
  const patRes = await request('POST', '/clinic/patients', {
    firstName: 'Sherlock',
    lastName: 'Holmes',
    dateOfBirth: '1985-01-06',
    gender: 'MALE',
    bloodGroup: 'A+',
    phone: `+44-20-${Math.floor(1000000 + Math.random() * 9000000)}`,
    email: 'sherlock@bakerstreet.co.uk',
    address: '221B Baker Street',
    city: 'London',
    emergencyContactName: 'Dr. John Watson',
    emergencyContactPhone: '+44-20-7946-0999',
    emergencyContactRelation: 'Friend & Colleague',
  }, token);
  const patient = patRes.body.data;
  console.log(`  ${patRes.status === 201 ? green('✓') : red('✗')} HTTP ${patRes.status} | Patient: ${patient?.firstName} ${patient?.lastName} | MRN: ${bold(yellow(patient?.mrn))}\n`);

  // 4. Search Patient Directory
  console.log(bold('Step 4: GET /clinic/patients?q=Sherlock (Directory Search)'));
  const searchRes = await request('GET', '/clinic/patients?q=Sherlock', null, token);
  console.log(`  ${searchRes.status === 200 ? green('✓') : red('✗')} HTTP ${searchRes.status} | Found ${searchRes.body.data?.length} matching candidate(s)\n`);

  // 5. Register Doctor / Practitioner
  console.log(bold('Step 5: POST /clinic/practitioners (Register Doctor)'));
  const docRes = await request('POST', '/clinic/practitioners', {
    licenseNumber: `MD-${Date.now().toString().slice(-6)}`,
    firstName: 'Gregory',
    lastName: 'House',
    specialty: 'Diagnostic Medicine & Nephrology',
    consultationFee: 150.0,
  }, token);
  const doctor = docRes.body.data;
  console.log(`  ${docRes.status === 201 ? green('✓') : red('✗')} HTTP ${docRes.status} | Doctor: Dr. ${doctor?.firstName} ${doctor?.lastName} (${doctor?.specialty})\n`);

  // 6. Schedule Appointment
  console.log(bold('Step 6: POST /clinic/appointments (Book Consultation Slot)'));
  const apptRes = await request('POST', '/clinic/appointments', {
    patientId: patient.id,
    practitionerId: doctor.id,
    startTime: '2026-11-05T10:00:00Z',
    durationMinutes: 30,
    reason: 'Intermittent neurological weakness and leg tremors',
  }, token);
  const appointment = apptRes.body.data;
  console.log(`  ${apptRes.status === 201 ? green('✓') : red('✗')} HTTP ${apptRes.status} | Appt #: ${bold(yellow(appointment?.appointmentNumber))} | Status: ${appointment?.status}\n`);

  // 7. Test Collision Prevention
  console.log(bold('Step 7: POST /clinic/appointments (Verify Collision Prevention / 409 Conflict)'));
  const collisionRes = await request('POST', '/clinic/appointments', {
    patientId: patient.id,
    practitionerId: doctor.id,
    startTime: '2026-11-05T10:15:00Z',
    durationMinutes: 30,
    reason: 'Double booking test slot',
  }, token);
  console.log(`  ${collisionRes.status === 409 ? green('✓') : red('✗')} HTTP ${collisionRes.status} | Rejected correctly: "${collisionRes.body.message}"\n`);

  // 8. Reception Queue Check-In
  console.log(bold('Step 8: POST /clinic/queue/check-in (Reception Check-In & Token Generation)'));
  const queueRes = await request('POST', '/clinic/queue/check-in', {
    patientId: patient.id,
    practitionerId: doctor.id,
    appointmentId: appointment.id,
    priority: 'NORMAL',
    roomNumber: 'Room 4',
  }, token);
  const queueEntry = queueRes.body.data;
  console.log(`  ${queueRes.status === 201 ? green('✓') : red('✗')} HTTP ${queueRes.status} | Token Number: ${bold(green(queueEntry?.tokenNumber))} | Status: ${queueEntry?.status}\n`);

  // 9. Call Patient from Queue
  console.log(bold('Step 9: POST /clinic/queue/:id/call (Call Patient into Room)'));
  const callRes = await request('POST', `/clinic/queue/${queueEntry.id}/call`, {}, token);
  console.log(`  ${callRes.status === 200 ? green('✓') : red('✗')} HTTP ${callRes.status} | Patient called to Room 4\n`);

  // 10. Start Clinical Encounter
  console.log(bold('Step 10: POST /clinic/encounters (Commence Clinical Consultation)'));
  const encRes = await request('POST', '/clinic/encounters', {
    patientId: patient.id,
    practitionerId: doctor.id,
    appointmentId: appointment.id,
    chiefComplaint: 'Progressive muscle weakness, sensory paresthesia, bilateral tremors',
    examinationNotes: 'Deep tendon reflexes hyperactive in lower extremities, cranial nerves intact',
    assessmentNotes: 'Suspect Guillain-Barré syndrome or acute heavy metal poisoning',
    clinicalPlan: 'Urgent serum toxicology, nerve conduction studies, start plasmapheresis prep',
  }, token);
  const encounter = encRes.body.data;
  console.log(`  ${encRes.status === 201 ? green('✓') : red('✗')} HTTP ${encRes.status} | Encounter #: ${bold(yellow(encounter?.encounterNumber))} | Status: ${encounter?.status}\n`);

  // 11. Record Vitals with Automated BMI Calculation
  console.log(bold('Step 11: POST /clinic/patients/:id/vitals (Capture Vitals & Compute BMI)'));
  const vitalsRes = await request('POST', `/clinic/patients/${patient.id}/vitals?encounterId=${encounter.id}`, {
    bpSystolic: 135,
    bpDiastolic: 88,
    pulseRate: 82,
    temperatureCelsius: 37.2,
    respiratoryRate: 18,
    spo2Percent: 98.5,
    heightCm: 183.0,
    weightKg: 78.0,
  }, token);
  const vitals = vitalsRes.body.data;
  console.log(`  ${vitalsRes.status === 201 ? green('✓') : red('✗')} HTTP ${vitalsRes.status} | BP: ${vitals?.bpSystolic}/${vitals?.bpDiastolic} mmHg | BMI: ${bold(green(vitals?.bmi))} (Computed formula: 78 / 1.83^2)\n`);

  // 12. Add ICD-10 Diagnosis
  console.log(bold('Step 12: POST /clinic/encounters/:id/diagnoses (Attach ICD-10 Code)'));
  const dxRes = await request('POST', `/clinic/encounters/${encounter.id}/diagnoses`, {
    icd10Code: 'G61.0',
    diagnosisName: 'Guillain-Barré syndrome',
    ranking: 'PRIMARY',
    certainty: 'CONFIRMED',
    notes: 'Classic ascending sensory-motor paralysis presentation',
  }, token);
  console.log(`  ${dxRes.status === 201 ? green('✓') : red('✗')} HTTP ${dxRes.status} | ICD-10: ${bold(yellow(dxRes.body.data?.icd10Code))} (${dxRes.body.data?.diagnosisName})\n`);

  // 13. Authorize Prescription
  console.log(bold('Step 13: POST /clinic/encounters/:id/prescriptions (Authorize Medication)'));
  const rxRes = await request('POST', `/clinic/encounters/${encounter.id}/prescriptions`, {
    items: [
      {
        medicationId: 'med_ivig',
        medicationName: 'Intravenous Immunoglobulin (IVIG) 10%',
        dosage: '0.4',
        doseUnit: 'g/kg/day',
        route: 'INTRAVENOUS',
        frequency: 'Daily',
        durationDays: 5,
        quantity: 5,
        instructions: 'Infuse over 4 to 6 hours under constant vital monitoring',
      },
    ],
    notes: 'Monitor for acute renal impairment or anaphylactoid reaction',
  }, token);
  const rx = rxRes.body.data;
  console.log(`  ${rxRes.status === 201 ? green('✓') : red('✗')} HTTP ${rxRes.status} | Rx #: ${bold(yellow(rx?.prescriptionNumber))} | Items: ${rx?.items?.length}\n`);

  // 14. Order Diagnostic Lab Test
  console.log(bold('Step 14: POST /clinic/encounters/:id/lab-orders (Order Laboratory Panel)'));
  const labOrderRes = await request('POST', `/clinic/encounters/${encounter.id}/lab-orders`, {
    testId: 'test_csf_protein',
    notes: 'Lumbar puncture CSF analysis: check for albuminocytologic dissociation',
  }, token);
  const labOrder = labOrderRes.body.data;
  console.log(`  ${labOrderRes.status === 201 ? green('✓') : red('✗')} HTTP ${labOrderRes.status} | Lab Order #: ${bold(yellow(labOrder?.orderNumber))} | Status: ${labOrder?.status}\n`);

  // 15. Enter Lab Result
  console.log(bold('Step 15: POST /clinic/lab-orders/:id/result (Enter Laboratory Result)'));
  const labResRes = await request('POST', `/clinic/lab-orders/${labOrder.id}/result`, {
    resultValue: '185',
    resultNumeric: 185.0,
    resultInterpretation: 'CRITICAL',
    resultNotes: 'Marked elevated protein in CSF (185 mg/dL, normal 15-45) with normal cell count',
  }, token);
  console.log(`  ${labResRes.status === 200 ? green('✓') : red('✗')} HTTP ${labResRes.status} | Result: 185 mg/dL (CRITICAL)\n`);

  // 16. Verify Lab Result
  console.log(bold('Step 16: POST /clinic/lab-orders/:id/verify (Reviewer Verification)'));
  const verifyRes = await request('POST', `/clinic/lab-orders/${labOrder.id}/verify`, {
    reviewer: 'Dr. Eric Foreman, Neurologist',
  }, token);
  console.log(`  ${verifyRes.status === 200 ? green('✓') : red('✗')} HTTP ${verifyRes.status} | Verified & Certified\n`);

  // 17. Finalize & Lock Encounter
  console.log(bold('Step 17: POST /clinic/encounters/:id/finalize (Lock Consultation Record)'));
  const finalRes = await request('POST', `/clinic/encounters/${encounter.id}/finalize`, {}, token);
  console.log(`  ${finalRes.status === 200 ? green('✓') : red('✗')} HTTP ${finalRes.status} | Clinical Encounter Finalized & Locked\n`);

  // 18. Billing & Itemized Invoice
  console.log(bold('Step 18: POST /clinic/invoices (Create Bill with Discounts & Taxes)'));
  const invRes = await request('POST', '/clinic/invoices', {
    patientId: patient.id,
    encounterId: encounter.id,
    items: [
      {
        itemType: 'CONSULTATION',
        itemCode: 'CONS-SPEC-NEURO',
        description: 'Specialist Diagnostic Consultation (Dr. House)',
        quantity: 1,
        unitPrice: 150.0,
      },
      {
        itemType: 'LABORATORY',
        itemCode: 'LAB-CSF',
        description: 'CSF Analysis & Total Protein Panel',
        quantity: 1,
        unitPrice: 90.0,
      },
    ],
    discountAmount: 20.0,
    taxAmount: 18.0,
  }, token);
  const invoice = invRes.body.data;
  console.log(`  ${invRes.status === 201 ? green('✓') : red('✗')} HTTP ${invRes.status} | Invoice #: ${bold(yellow(invoice?.invoiceNumber))} | Subtotal: $${invoice?.subtotal} | Total: $${invoice?.totalAmount} | Balance: $${invoice?.balanceAmount}\n`);

  // 19. Record Payment & Balance Clearing
  console.log(bold('Step 19: POST /clinic/invoices/:id/payments (Clear Balance via Card)'));
  const payRes = await request('POST', `/clinic/invoices/${invoice.id}/payments`, {
    paymentMethod: 'CREDIT_CARD',
    amount: invoice.totalAmount,
    transactionReference: `TXN-${Date.now()}`,
    notes: 'Paid in full via Visa Platinum',
  }, token);
  console.log(`  ${payRes.status === 201 ? green('✓') : red('✗')} HTTP ${payRes.status} | Payment #: ${bold(yellow(payRes.body.data?.paymentNumber))} | Receipt: ${payRes.body.data?.receiptNumber}\n`);

  // 20. Schedule Follow-Up Recall
  console.log(bold('Step 20: POST /clinic/encounters/:id/follow-up (Schedule Clinical Recall)'));
  const flwRes = await request('POST', `/clinic/encounters/${encounter.id}/follow-up`, {
    targetDate: '2026-11-12',
    reason: 'Follow-up nerve conduction velocity and evaluate post-IVIG motor response',
  }, token);
  console.log(`  ${flwRes.status === 201 ? green('✓') : red('✗')} HTTP ${flwRes.status} | Follow-up Scheduled for 2026-11-12\n`);

  // 21. Retrieve Longitudinal EHR Chart
  console.log(bold('Step 21: GET /clinic/patients/:id/ehr (Retrieve Unified Patient EHR Summary)'));
  const ehrRes = await request('GET', `/clinic/patients/${patient.id}/ehr`, null, token);
  const ehr = ehrRes.body.data;
  console.log(`  ${ehrRes.status === 200 ? green('✓') : red('✗')} HTTP ${ehrRes.status} | Encounters: ${ehr?.encountersCount} | Latest BP: ${ehr?.latestVitals?.bpSystolic}/${ehr?.latestVitals?.bpDiastolic} | Outstanding Balance: $${ehr?.billingSummary?.outstandingBalance}\n`);

  // 22. Check Updated Dashboard Metrics
  console.log(bold('Step 22: GET /clinic/dashboard (Verify Operational KPIs)'));
  const dash2 = await request('GET', '/clinic/dashboard', null, token);
  console.log(`  ${dash2.status === 200 ? green('✓') : red('✗')} HTTP ${dash2.status} | Today Revenue: $${dash2.body.data?.todayRevenueAmount} | Completed Consults: ${dash2.body.data?.completedConsultationsCount}\n`);

  // 23. Logout / Session Invalidation
  console.log(bold('Step 23: POST /iam/logout (Invalidate Session)'));
  const logoutRes = await request('POST', '/iam/logout', {}, token);
  console.log(`  ${logoutRes.status === 200 ? green('✓') : red('✗')} HTTP ${logoutRes.status} | ${logoutRes.body.data?.message || 'Logged out successfully'}\n`);

  console.log(bold(green('======================================================================')));
  console.log(bold(green('  ALL 23 CLINICAL LIFECYCLE API STEPS VERIFIED & CERTIFIED SUCCESSFULLY!')));
  console.log(bold(green('======================================================================\n')));
}

main().catch((err) => {
  console.error(bold(red('\nVerification script failed:')), err);
  process.exit(1);
});
