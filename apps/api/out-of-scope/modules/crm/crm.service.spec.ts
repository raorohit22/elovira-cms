import { Test, TestingModule } from '@nestjs/testing';
import { CrmService } from './crm.service';
import { SalesService } from '../sales/sales.service';
import { BadRequestException } from '@nestjs/common';

describe('CrmService (Wave 4.2 - CRM Pipeline & Customer Conversion)', () => {
  let service: CrmService;
  let mockSalesService: any;

  const tenantId = 'tenant_crm_test';

  beforeEach(async () => {
    mockSalesService = {
      createCustomer: jest.fn().mockImplementation((tId, dto) =>
        Promise.resolve({
          id: 'cust_auto_gen_123',
          tenantId: tId,
          customerCode: dto.customerCode,
          customerName: dto.customerName,
          creditLimit: dto.creditLimit,
          currentOutstanding: 0,
          currency: dto.currency,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date(),
        }),
      ),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CrmService,
        { provide: SalesService, useValue: mockSalesService },
      ],
    }).compile();

    service = module.get<CrmService>(CrmService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Lead Lifecycle & Funnel Conversion', () => {
    it('should create a lead, update status, and convert to customer with deal', async () => {
      // 1. Create Lead
      const lead = await service.createLead(tenantId, {
        leadName: 'Alice Walker',
        email: 'alice@acme.corp',
        company: 'Acme Corp',
        source: 'CAMPAIGN',
        notes: 'Interested in enterprise license',
      });

      expect(lead.id).toBeDefined();
      expect(lead.status).toBe('OPEN');

      // 2. Update status to QUALIFIED
      const qualified = await service.updateLeadStatus(tenantId, lead.id, 'QUALIFIED');
      expect(qualified.status).toBe('QUALIFIED');

      // 3. Convert Lead
      const conversion = await service.convertLead(tenantId, lead.id, {
        createDeal: true,
        dealName: 'Acme Enterprise Contract',
        dealAmount: 50000,
      });

      expect(conversion.lead.status).toBe('CONVERTED');
      expect(conversion.customerId).toBe('cust_auto_gen_123');
      expect(conversion.deal).toBeDefined();
      expect(conversion.deal?.dealAmount).toBe(50000);
      expect(conversion.deal?.stage).toBe('QUALIFICATION');
      expect(conversion.deal?.probabilityPercent).toBe(25);
      expect(conversion.deal?.weightedAmount).toBe(12500); // 50000 * 0.25

      // 4. Reject converting already converted lead
      await expect(
        service.convertLead(tenantId, lead.id, { customerId: 'cust_other' }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('Deals & Pipeline Stage Weighted Sizing', () => {
    it('should calculate weighted pipeline totals and transitions accurately', async () => {
      // Create Deal 1: $100,000 at PROPOSAL (default 60%)
      const deal1 = await service.createDeal(tenantId, {
        customerId: 'cust_01',
        dealName: 'Cloud Migration',
        dealAmount: 100000,
        stage: 'PROPOSAL',
      });
      expect(deal1.probabilityPercent).toBe(60);
      expect(deal1.weightedAmount).toBe(60000);

      // Create Deal 2: $20,000 at PROSPECTING (default 10%)
      await service.createDeal(tenantId, {
        customerId: 'cust_02',
        dealName: 'Support Retainer',
        dealAmount: 20000,
        stage: 'PROSPECTING',
      });

      // Advance Deal 1 to CLOSED_WON (100%)
      await service.updateDealStage(tenantId, deal1.id, { stage: 'CLOSED_WON' });

      const summary = await service.getPipelineSummary(tenantId);
      expect(summary.totalDeals).toBe(2);
      expect(summary.totalPipelineValue).toBe(120000);
      // Deal 1 (CLOSED_WON: $100,000 @ 100% = $100,000) + Deal 2 (PROSPECTING: $20,000 @ 10% = $2,000) = $102,000
      expect(summary.totalWeightedValue).toBe(102000);

      const wonStage = summary.stages.find((s) => s.stage === 'CLOSED_WON');
      expect(wonStage?.dealCount).toBe(1);
      expect(wonStage?.totalAmount).toBe(100000);
      expect(wonStage?.weightedAmount).toBe(100000);
    });
  });
});
