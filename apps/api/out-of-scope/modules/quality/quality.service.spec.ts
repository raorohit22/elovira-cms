/**
 * @fileoverview Unit Test Suite for QualityService
 * @module modules/quality/quality.service.spec
 */

import { QualityService } from './quality.service';

describe('QualityService (ERPNext Quality Lifecycle)', () => {
  let service: QualityService;
  const tenantId = 'tenant_test_qa';

  beforeEach(() => {
    service = new QualityService();
  });

  it('should create inspection template with numeric tolerances and qualitative criteria', async () => {
    const template = await service.createTemplate(tenantId, {
      templateCode: 'QAT-TURBINE-01',
      templateName: 'Turbine Blade Precision Inspection',
      parameters: [
        {
          parameterName: 'Blade Thickness (mm)',
          parameterType: 'NUMERIC',
          targetValue: 12.5,
          minTolerance: 12.45,
          maxTolerance: 12.55,
        },
        {
          parameterName: 'Surface Flaw Detection',
          parameterType: 'PASS_FAIL',
          acceptanceCriteria: 'Zero microcracks under UV dye penetrant',
        },
      ],
    });

    expect(template.id).toBeDefined();
    expect(template.parameters.length).toBe(2);

    const retrieved = await service.getTemplate(tenantId, template.id);
    expect(retrieved.templateCode).toBe('QAT-TURBINE-01');
  });

  it('should execute quality inspection and accept when all parameters pass', async () => {
    const inspection = await service.createInspection(tenantId, {
      inspectionCode: 'QI-2026-001',
      referenceType: 'PURCHASE_RECEIPT',
      referenceId: 'grn_titanium_lot_42',
      itemId: 'itm_titanium_blade',
      inspectorId: 'usr_qa_inspector_1',
      sampleSize: 5,
    });

    expect(inspection.status).toBe('PENDING');

    const result = await service.submitReadings(tenantId, inspection.id, {
      readings: [
        { parameterName: 'Blade Thickness', readingValue: 12.51, testResult: 'PASS' },
        { parameterName: 'Surface Flaw', testResult: 'PASS' },
      ],
    });

    expect(result.status).toBe('ACCEPTED');
    expect(result.readings.length).toBe(2);
  });

  it('should reject inspection when critical reading fails and trigger NCR & CAPA resolution', async () => {
    const inspection = await service.createInspection(tenantId, {
      inspectionCode: 'QI-2026-002',
      referenceType: 'WORK_ORDER',
      referenceId: 'wo_mfg_batch_99',
      itemId: 'itm_turbine_blade',
      inspectorId: 'usr_qa_inspector_1',
    });

    // 1. Submit failing reading
    const failedInspection = await service.submitReadings(tenantId, inspection.id, {
      readings: [
        { parameterName: 'Blade Thickness', readingValue: 12.65, testResult: 'FAIL', remarks: 'Exceeds max tolerance +0.15mm' },
      ],
    });
    expect(failedInspection.status).toBe('REJECTED');

    // 2. Raise Non-Conformance Report (NCR)
    const ncr = await service.createNcr(tenantId, {
      ncrCode: 'NCR-2026-091',
      inspectionId: failedInspection.id,
      severity: 'CRITICAL',
      description: 'Dimensional out-of-tolerance on batch batch_99',
      defectiveQty: 25,
      disposition: 'REWORK',
      rootCause: 'CNC Tool Wear offset drift after 500 cycles',
    });
    expect(ncr.id).toBeDefined();
    expect(ncr.status).toBe('OPEN');

    // 3. Create CAPA Action
    const capa = await service.createCapa(tenantId, {
      capaCode: 'CAPA-2026-44',
      ncrId: ncr.id,
      actionType: 'CORRECTIVE',
      rootCauseAnalysis: 'Tool wear monitoring threshold was set too wide (600 cycles vs 400)',
      actionPlan: 'Recalibrate automated tool-touch probe every 350 cycles and update CNC program',
      assignedTo: 'usr_lead_machinist',
      dueDate: '2026-10-25',
    });
    expect(capa.status).toBe('IN_PROGRESS');

    // 4. Verify CAPA execution
    const verifiedCapa = await service.verifyCapa(tenantId, capa.id, {
      verifiedBy: 'usr_qa_director',
      verificationNotes: 'Tool offset sensor threshold updated to 350 cycles and validated on test coupon',
    });
    expect(verifiedCapa.status).toBe('VERIFIED');
  });
});
