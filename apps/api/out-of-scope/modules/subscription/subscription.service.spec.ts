import { Test, TestingModule } from '@nestjs/testing';
import { SubscriptionService } from './subscription.service';
import { OutboxService } from '../outbox/outbox.service';

describe('SubscriptionService (subscription-core)', () => {
  let service: SubscriptionService;
  let outboxService: { enqueueEvent: jest.Mock };

  const tenantId = 'tenant_subscription_test';

  beforeEach(async () => {
    outboxService = {
      enqueueEvent: jest.fn().mockResolvedValue({ id: 'evt_test' }),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SubscriptionService,
        { provide: OutboxService, useValue: outboxService },
      ],
    }).compile();

    service = module.get<SubscriptionService>(SubscriptionService);
  });

  it('should create plans and initialize subscriptions with trial periods', async () => {
    const plan = await service.createPlan(tenantId, {
      planCode: 'PRO_MONTHLY',
      name: 'Pro Monthly Plan',
      billingInterval: 'MONTHLY',
      intervalCount: 1,
      currency: 'USD',
      amount: 49.99,
      trialPeriodDays: 14,
    });

    expect(plan.id).toBeDefined();
    expect(plan.plan_code).toBe('PRO_MONTHLY');
    expect(plan.amount).toBe(49.99);
    expect(plan.trial_period_days).toBe(14);

    const sub = await service.createSubscription(tenantId, {
      customerId: 'cust_123',
      planId: plan.id,
      quantity: 1,
    });

    expect(sub.id).toBeDefined();
    expect(sub.status).toBe('TRIALING');
    expect(sub.trial_start).toBeDefined();
    expect(sub.trial_end).toBeDefined();
    expect(sub.current_period_start.getTime()).toBe(sub.trial_end!.getTime());
    expect(outboxService.enqueueEvent).toHaveBeenCalledWith(
      tenantId,
      'subscription.created',
      'Subscription',
      sub.id,
      expect.any(Object),
    );
  });

  it('should calculate accurate mathematical proration when upgrading mid-cycle', async () => {
    // 1. Create Base ($50/mo) and Pro ($100/mo) plans
    const basePlan = await service.createPlan(tenantId, {
      planCode: 'BASE',
      name: 'Base Tier',
      amount: 50.0,
      billingInterval: 'MONTHLY',
      trialPeriodDays: 0,
    });

    const proPlan = await service.createPlan(tenantId, {
      planCode: 'PRO',
      name: 'Pro Tier',
      amount: 100.0,
      billingInterval: 'MONTHLY',
      trialPeriodDays: 0,
    });

    // 2. Create subscription starting 15 days ago (exactly mid-month)
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 15);

    const sub = await service.createSubscription(tenantId, {
      customerId: 'cust_prorate',
      planId: basePlan.id,
      startDate: startDate.toISOString(),
    });

    // 3. Upgrade to Pro plan as of today
    const upgradeResult = await service.upgradeSubscription(tenantId, sub.id, {
      newPlanId: proPlan.id,
      prorate: true,
    });

    expect(upgradeResult.subscription.plan_id).toBe(proPlan.id);
    expect(upgradeResult.proration.oldPlanAmount).toBe(50.0);
    expect(upgradeResult.proration.newPlanAmount).toBe(100.0);
    // Unused fraction should be roughly ~0.50
    expect(upgradeResult.proration.unusedFraction).toBeGreaterThan(0.4);
    expect(upgradeResult.proration.unusedFraction).toBeLessThan(0.6);
    expect(upgradeResult.proration.proratedNetDue).toBeGreaterThan(20);
    expect(upgradeResult.proration.proratedNetDue).toBeLessThan(30);
    expect(upgradeResult.invoice).toBeDefined();
    expect(upgradeResult.invoice!.status).toBe('PAID');
    expect(outboxService.enqueueEvent).toHaveBeenCalledWith(
      tenantId,
      'subscription.upgraded',
      'Subscription',
      sub.id,
      expect.any(Object),
    );
  });

  it('should execute recurring billing runs, generating invoices and rolling cycles forward', async () => {
    const plan = await service.createPlan(tenantId, {
      planCode: 'BIZ_ANNUAL',
      name: 'Business Annual',
      amount: 1200.0,
      billingInterval: 'ANNUAL',
      intervalCount: 1,
      trialPeriodDays: 0,
    });

    // Sub started 1 year ago, due now
    const pastStart = new Date();
    pastStart.setFullYear(pastStart.getFullYear() - 1);

    const sub = await service.createSubscription(tenantId, {
      customerId: 'cust_billing_run',
      planId: plan.id,
      startDate: pastStart.toISOString(),
    });

    const runResult = await service.processBillingRun(tenantId, new Date());

    expect(runResult.processedCount).toBeGreaterThanOrEqual(1);
    const invoice = runResult.invoices.find(i => i.subscription_id === sub.id);
    expect(invoice).toBeDefined();
    expect(invoice!.total_amount).toBe(1200.0);
    expect(invoice!.status).toBe('PAID');

    // Verify sub current period rolled forward
    const updatedSub = await service.getSubscription(tenantId, sub.id);
    expect(updatedSub.current_period_end.getTime()).toBeGreaterThan(new Date().getTime());
    expect(outboxService.enqueueEvent).toHaveBeenCalledWith(
      tenantId,
      'subscription.invoice_generated',
      'SubscriptionInvoice',
      invoice!.id,
      expect.any(Object),
    );
  });

  it('should execute automated dunning retry policies on payment failure up to max attempts', async () => {
    const plan = await service.createPlan(tenantId, {
      planCode: 'FAIL_TEST',
      name: 'Dunning Test',
      amount: 29.0,
      trialPeriodDays: 0,
    });

    const sub = await service.createSubscription(tenantId, {
      customerId: 'cust_dunning',
      planId: plan.id,
    });

    // Manually push an unpaid invoice into the in-memory store
    const now = new Date();
    const invoiceRecord = {
      id: 'inv_fail_1',
      tenant_id: tenantId,
      subscription_id: sub.id,
      customer_id: sub.customer_id,
      invoice_number: 'SUB-INV-FAIL-001',
      period_start: now,
      period_end: now,
      subtotal: 29.0,
      tax_amount: 0,
      total_amount: 29.0,
      currency: 'USD',
      status: 'DRAFT' as const,
      attempt_count: 0,
      created_at: now,
      updated_at: now,
    };
    (service as any).invoices.set(invoiceRecord.id, invoiceRecord);

    // Attempt 1: should set status PAST_DUE and schedule retry +24h
    const dun1 = await service.handlePaymentFailure(tenantId, invoiceRecord.id, {
      failureReason: 'Card expired',
    });
    expect(dun1.attemptCount).toBe(1);
    expect(dun1.isMaxAttemptsExceeded).toBe(false);
    expect(dun1.subscriptionStatus).toBe('PAST_DUE');
    expect(dun1.nextRetryAt).toBeDefined();

    // Attempt 2: should schedule retry +48h
    const dun2 = await service.handlePaymentFailure(tenantId, invoiceRecord.id, {
      failureReason: 'Insufficient funds',
    });
    expect(dun2.attemptCount).toBe(2);
    expect(dun2.isMaxAttemptsExceeded).toBe(false);
    expect(dun2.subscriptionStatus).toBe('PAST_DUE');

    // Attempt 3: max attempts reached -> should cancel subscription
    const dun3 = await service.handlePaymentFailure(tenantId, invoiceRecord.id, {
      failureReason: 'Do not honor',
    });
    expect(dun3.attemptCount).toBe(3);
    expect(dun3.isMaxAttemptsExceeded).toBe(true);
    expect(dun3.subscriptionStatus).toBe('CANCELED');

    const finalSub = await service.getSubscription(tenantId, sub.id);
    expect(finalSub.status).toBe('CANCELED');
  });
});
