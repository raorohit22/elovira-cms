import { Test, TestingModule } from '@nestjs/testing';
import { LedgerService } from './ledger.service';
import { DatabaseService } from '../../../infrastructure/database/database.service';
import { DocStatus } from './ledger.types';
import { BadRequestException } from '@nestjs/common';

describe('LedgerService (Frappe Submittable/Amendable Standard)', () => {
  let service: LedgerService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LedgerService,
        {
          provide: DatabaseService,
          useValue: { query: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<LedgerService>(LedgerService);
  });

  it('should create initial draft document in docstatus 0', async () => {
    const doc = await service.createDraft('tenant_1', 'PurchaseOrder', { total: 10000 });
    expect(doc.id).toBeDefined();
    expect(doc.docstatus).toBe(DocStatus.DRAFT);
    expect(doc.amendmentVersion).toBe(0);
  });

  it('should submit draft document and freeze it permanently', async () => {
    const draft = await service.createDraft('tenant_1', 'PurchaseOrder', { total: 10000 });
    const submitted = await service.submit('tenant_1', draft.id);

    expect(submitted.docstatus).toBe(DocStatus.SUBMITTED);
    expect(submitted.submittedAt).toBeDefined();

    // Re-submission or mutation must be rejected
    await expect(service.submit('tenant_1', draft.id)).rejects.toThrow(BadRequestException);
  });

  it('should cancel submitted document and permit amendment', async () => {
    const draft = await service.createDraft('tenant_1', 'Invoice', { amount: 500 });
    await service.submit('tenant_1', draft.id);

    const cancelled = await service.cancel('tenant_1', draft.id, 'Customer changed specs');
    expect(cancelled.docstatus).toBe(DocStatus.CANCELLED);
    expect(cancelled.cancellationReason).toBe('Customer changed specs');

    // Create amendment
    const amended = await service.amend('tenant_1', draft.id, { amount: 650 });
    expect(amended.docstatus).toBe(DocStatus.DRAFT);
    expect(amended.amendedFrom).toBe(draft.id);
    expect(amended.amendmentVersion).toBe(1);
    expect(amended.payload.amount).toBe(650);

    const lineage = await service.getLineage('tenant_1', amended.id);
    expect(lineage.length).toBe(2);
    expect(lineage[0].id).toBe(draft.id);
    expect(lineage[1].id).toBe(amended.id);
  });
});
