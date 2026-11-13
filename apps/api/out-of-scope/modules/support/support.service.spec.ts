import { Test, TestingModule } from '@nestjs/testing';
import { SupportService } from './support.service';
import { calculateBusinessHoursTarget } from './support-sla.calculator';

describe('SupportService (Wave 4.3 - Support SLA & Breach Escalation)', () => {
  let service: SupportService;
  const tenantId = 'tenant_support_test';

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [SupportService],
    }).compile();

    service = module.get<SupportService>(SupportService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('Business-Hours SLA Calculator', () => {
    it('should correctly advance target within working day', () => {
      // Wednesday 10:00 AM UTC + 4 hours -> Wednesday 2:00 PM (14:00) UTC
      const start = new Date('2026-10-21T10:00:00.000Z');
      const target = calculateBusinessHoursTarget(start, 4);
      expect(target.getUTCHours()).toBe(14);
      expect(target.getUTCDate()).toBe(21);
    });

    it('should rollover past 17:00 and skip weekend', () => {
      // Friday 3:00 PM (15:00) UTC + 4 hours:
      // Friday remaining = 2 hours (15:00-17:00).
      // Leftover 2 hours rolls over past weekend to Monday morning 9:00 + 2 = Monday 11:00 AM UTC.
      const friday = new Date('2026-10-23T15:00:00.000Z'); // Friday
      const target = calculateBusinessHoursTarget(friday, 4);
      expect(target.getUTCDay()).toBe(1); // Monday
      expect(target.getUTCHours()).toBe(11);
    });
  });

  describe('Ticket Lifecycle & SLA Breach Detection', () => {
    it('should create ticket, record timely response and resolution', async () => {
      const ticket = await service.createTicket(tenantId, {
        customerId: 'cust_enterprise_01',
        subject: 'Database latency spike',
        description: 'P99 latency exceeding 500ms',
        priority: 'URGENT',
      });

      expect(ticket.id).toBeDefined();
      expect(ticket.isSlaBreached).toBe(false);
      expect(ticket.status).toBe('OPEN');

      // First response within deadline
      const responseTime = new Date(ticket.createdAt.getTime() + 10 * 60 * 1000); // 10 mins later
      const responded = await service.recordFirstResponse(tenantId, ticket.id, responseTime);
      expect(responded.firstRespondedAt).toEqual(responseTime);
      expect(responded.isSlaBreached).toBe(false);
      expect(responded.status).toBe('IN_PROGRESS');

      // Resolve within resolution deadline
      const resolutionTime = new Date(ticket.createdAt.getTime() + 60 * 60 * 1000); // 1 hour later
      const resolved = await service.resolveTicket(tenantId, ticket.id, {}, resolutionTime);
      expect(resolved.status).toBe('RESOLVED');
      expect(resolved.isSlaBreached).toBe(false);
    });

    it('should detect breached tickets during automated evaluation', async () => {
      const ticket = await service.createTicket(tenantId, {
        customerId: 'cust_enterprise_02',
        subject: 'Outage report',
        description: 'Server unreachable',
        priority: 'HIGH',
      });

      // Simulate future time far past resolution deadline
      const farFuture = new Date(ticket.resolutionBy.getTime() + 24 * 3600 * 1000);
      const breaches = await service.evaluateSlaBreaches(tenantId, farFuture);

      expect(breaches.length).toBe(1);
      expect(breaches[0].id).toBe(ticket.id);
      expect(breaches[0].isSlaBreached).toBe(true);

      const refreshed = await service.getTicket(tenantId, ticket.id);
      expect(refreshed.isSlaBreached).toBe(true);
      expect(refreshed.breachReason).toContain('exceeded resolution deadline');
    });
  });
});
