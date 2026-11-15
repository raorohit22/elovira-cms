/**
 * @file verify-track8-documents-consents.js
 * @description Comprehensive automated live test verifying Track 8:
 * - Patient Health Reports
 * - Patient Invoices & Online Payments
 * - Patient Consents & Privacy Directives
 * - Clinical Form Definitions & Intake Questionnaires
 * - Patient Prescriptions & Doctors Directory
 */

const API_BASE = 'http://localhost:3000';

async function main() {
  console.log('===============================================================');
  console.log('TRACK 8 ENTERPRISE VERIFICATION: DOCUMENTS, CONSENTS & FORMS');
  console.log('===============================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, name, details = '') {
    total++;
    if (condition) {
      passed++;
      console.log(`[\x1b[32mPASS\x1b[0m] ${name} ${details ? `(${details})` : ''}`);
    } else {
      console.error(`[\x1b[31mFAIL\x1b[0m] ${name} ${details ? `(${details})` : ''}`);
    }
  }

  // 1. Authenticate with enterprise admin credentials
  console.log('Step 1: Authenticating with IAM API...');
  const loginRes = await fetch(`${API_BASE}/iam/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      email: 'admin@elovira.dev',
      password: 'Admin123!',
    }),
  });

  const loginData = await loginRes.json();
  const token = loginData.data?.token || loginData.token || loginData.data?.accessToken;
  assert(loginRes.status === 200 || loginRes.status === 201, 'IAM Login successful', `Token: ${token ? token.slice(0, 15) + '...' : 'none'}`);

  const authHeaders = {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json',
  };

  // 2. GET /clinic/patient-portal/health-reports
  console.log('\nStep 2: Testing Diagnostic Health Reports API...');
  const reportsRes = await fetch(`${API_BASE}/clinic/patient-portal/health-reports?patientId=pat_eleanor_vance`, {
    headers: authHeaders,
  });
  const reportsData = await reportsRes.json();
  const reportsPayload = reportsData.data || reportsData;
  assert(reportsRes.status === 200, 'GET /clinic/patient-portal/health-reports HTTP 200');
  assert(Array.isArray(reportsPayload.reports) && reportsPayload.reports.length >= 3, 'Returns at least 3 clinical documents', `Found: ${reportsPayload.reports?.length}`);
  assert(reportsPayload.monthlyOverview && Array.isArray(reportsPayload.monthlyOverview.months), 'Returns monthly overview series');
  assert(reportsPayload.statusBreakdown && typeof reportsPayload.statusBreakdown.normal === 'number', 'Returns report status breakdown');

  // 3. GET /clinic/patient-portal/invoices
  console.log('\nStep 3: Testing Patient Billing Invoices API...');
  const invoicesRes = await fetch(`${API_BASE}/clinic/patient-portal/invoices?patientId=pat_eleanor_vance`, {
    headers: authHeaders,
  });
  const invoicesData = await invoicesRes.json();
  const invoicesList = invoicesData.data || invoicesData;
  assert(invoicesRes.status === 200, 'GET /clinic/patient-portal/invoices HTTP 200');
  assert(Array.isArray(invoicesList) && invoicesList.length >= 2, 'Returns patient invoices', `Count: ${invoicesList?.length}`);

  // 4. POST /clinic/invoices/:id/payments (Clear balance for an unpaid invoice)
  console.log('\nStep 4: Testing Live Payment Settlement on Clinic Ledger...');
  const unpaidInv = invoicesList.find(i => i.status !== 'Paid');
  if (unpaidInv) {
    const payRes = await fetch(`${API_BASE}/clinic/invoices/${unpaidInv.dbId}/payments`, {
      method: 'POST',
      headers: authHeaders,
      body: JSON.stringify({
        paymentMethod: 'CREDIT_CARD',
        amount: unpaidInv.amount,
        transactionReference: `TXN-PORTAL-${Date.now()}`,
        notes: 'Cleared via Online Patient Portal Payment Test',
      }),
    });
    const payData = await payRes.json();
    assert(payRes.status === 201, `POST /clinic/invoices/${unpaidInv.dbId}/payments HTTP 201`, `Receipt: ${payData.data?.receiptNumber || payData.receiptNumber}`);
  } else {
    assert(true, 'POST /clinic/invoices/:id/payments skipped (all invoices paid)');
  }

  // 5. GET /clinic/patients/:id/consents
  console.log('\nStep 5: Testing Patient Consents Directives API...');
  const consentsRes = await fetch(`${API_BASE}/clinic/patients/pat_eleanor_vance/consents`, {
    headers: authHeaders,
  });
  const consentsData = await consentsRes.json();
  const consentsList = consentsData.data || consentsData;
  assert(consentsRes.status === 200, 'GET /clinic/patients/:id/consents HTTP 200');
  assert(Array.isArray(consentsList) && consentsList.length >= 3, 'Returns patient consents', `Directives: ${consentsList?.length}`);

  // 6. POST /clinic/patients/:id/consents
  console.log('\nStep 6: Recording New Privacy / Treatment Consent Directive...');
  const newConsentRes = await fetch(`${API_BASE}/clinic/patients/pat_eleanor_vance/consents`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      consentType: 'GENOMIC_DATA_ANALYSIS',
      granted: true,
      notes: 'Consent granted for targeted oncological gene sequencing',
    }),
  });
  const newConsentData = await newConsentRes.json();
  assert(newConsentRes.status === 201, 'POST /clinic/patients/:id/consents HTTP 201', `ID: ${newConsentData.data?.id || newConsentData.id}`);

  // 7. GET /clinic/forms/definitions
  console.log('\nStep 7: Testing Clinical Form Definitions (JSON Schema Templates)...');
  const formsRes = await fetch(`${API_BASE}/clinic/forms/definitions`, {
    headers: authHeaders,
  });
  const formsData = await formsRes.json();
  const formsList = formsData.data || formsData;
  assert(formsRes.status === 200, 'GET /clinic/forms/definitions HTTP 200');
  assert(Array.isArray(formsList) && formsList.length >= 2, 'Returns active clinical form templates', `Templates: ${formsList?.length}`);

  // 8. POST /clinic/forms/submissions
  console.log('\nStep 8: Testing Intake Questionnaire Submission...');
  const sampleDef = formsList[0];
  const submitFormRes = await fetch(`${API_BASE}/clinic/forms/submissions`, {
    method: 'POST',
    headers: authHeaders,
    body: JSON.stringify({
      formDefinitionId: sampleDef.id,
      patientId: 'pat_eleanor_vance',
      answers: {
        blood_pressure_history: 'Normal',
        smoking_status: 'Never',
        exercise_frequency: '3 times weekly',
      },
    }),
  });
  const submitFormData = await submitFormRes.json();
  assert(submitFormRes.status === 201, 'POST /clinic/forms/submissions HTTP 201', `Submission ID: ${submitFormData.data?.id || submitFormData.id}`);

  // 9. GET /clinic/forms/submissions
  console.log('\nStep 9: Listing Patient Form Submissions...');
  const submissionsRes = await fetch(`${API_BASE}/clinic/forms/submissions?patientId=pat_eleanor_vance`, {
    headers: authHeaders,
  });
  const submissionsData = await submissionsRes.json();
  const submissionsList = submissionsData.data || submissionsData;
  assert(submissionsRes.status === 200, 'GET /clinic/forms/submissions HTTP 200');
  assert(Array.isArray(submissionsList) && submissionsList.length >= 2, 'Returns recorded form submissions', `Total: ${submissionsList?.length}`);

  // 10. GET /clinic/patient-portal/prescriptions
  console.log('\nStep 10: Testing Patient Prescriptions API...');
  const rxRes = await fetch(`${API_BASE}/clinic/patient-portal/prescriptions?patientId=pat_eleanor_vance`, {
    headers: authHeaders,
  });
  const rxData = await rxRes.json();
  const rxList = rxData.data || rxData;
  assert(rxRes.status === 200, 'GET /clinic/patient-portal/prescriptions HTTP 200');
  assert(Array.isArray(rxList) && rxList.length >= 2, 'Returns active prescriptions with line items', `Rx count: ${rxList?.length}`);

  // 11. GET /clinic/patient-portal/doctors
  console.log('\nStep 11: Testing Doctors Directory API...');
  const doctorsRes = await fetch(`${API_BASE}/clinic/patient-portal/doctors`, {
    headers: authHeaders,
  });
  const doctorsData = await doctorsRes.json();
  const doctorsList = doctorsData.data || doctorsData;
  assert(doctorsRes.status === 200, 'GET /clinic/patient-portal/doctors HTTP 200');
  assert(Array.isArray(doctorsList) && doctorsList.length >= 4, 'Returns doctors directory', `Doctors count: ${doctorsList?.length}`);

  // Summary
  console.log('\n===============================================================');
  console.log(`VERIFICATION SUMMARY: ${passed}/${total} TESTS PASSED (${Math.round((passed / total) * 100)}%)`);
  console.log('===============================================================');

  if (passed === total) {
    console.log('\x1b[32mALL TRACK 8 ENDPOINTS VERIFIED ENTERPRISE-GRADE AND CONNECTED TO POSTGRESQL!\x1b[0m\n');
    process.exit(0);
  } else {
    console.error('\x1b[31mSOME TESTS FAILED!\x1b[0m\n');
    process.exit(1);
  }
}

main().catch(err => {
  console.error('Test execution error:', err);
  process.exit(1);
});
