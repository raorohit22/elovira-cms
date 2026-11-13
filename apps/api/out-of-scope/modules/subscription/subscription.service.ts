import { Injectable, NotFoundException, BadRequestException, Logger, Optional } from '@nestjs/common';
import * as crypto from 'crypto';
import { DatabaseService } from '../../infrastructure/database/database.service';
import { OutboxService } from '../outbox/outbox.service';
import {
  BillingInterval,
  SubscriptionStatus,
  InvoiceStatus,
  SubscriptionPlanRecord,
  SubscriptionRecord,
  SubscriptionInvoiceRecord,
  ProrationCalculation,
  DunningResult,
} from './subscription.types';
import { CreateSubscriptionPlanDto } from './dtos/create-subscription-plan.dto';
import { CreateSubscriptionDto } from './dtos/create-subscription.dto';
import { UpgradeSubscriptionDto } from './dtos/upgrade-subscription.dto';
import { RecordPaymentFailureDto } from './dtos/record-payment-failure.dto';

@Injectable()
export class SubscriptionService {
  private readonly logger = new Logger(SubscriptionService.name);

  // In-memory fallback and test store
  private readonly plans = new Map<string, SubscriptionPlanRecord>();
  private readonly subscriptions = new Map<string, SubscriptionRecord>();
  private readonly invoices = new Map<string, SubscriptionInvoiceRecord>();

  constructor(
    @Optional() private readonly outboxService?: OutboxService,
    @Optional() private readonly dbService?: DatabaseService,
  ) {}

  /**
   * Helper to calculate the next date given an interval and count.
   */
  private calculateNextPeriod(startDate: Date, interval: BillingInterval, count: number): Date {
    const nextDate = new Date(startDate.getTime());
    switch (interval) {
      case 'DAILY':
        nextDate.setDate(nextDate.getDate() + count);
        break;
      case 'WEEKLY':
        nextDate.setDate(nextDate.getDate() + 7 * count);
        break;
      case 'MONTHLY':
        nextDate.setMonth(nextDate.getMonth() + count);
        break;
      case 'ANNUAL':
        nextDate.setFullYear(nextDate.getFullYear() + count);
        break;
    }
    return nextDate;
  }

  /**
   * Registers a new subscription plan with billing frequency, pricing, and trial policies.
   */
  async createPlan(tenantId: string, dto: CreateSubscriptionPlanDto): Promise<SubscriptionPlanRecord> {
    const id = `plan_${crypto.randomBytes(8).toString('hex')}`;
    const now = new Date();

    const record: SubscriptionPlanRecord = {
      id,
      tenant_id: tenantId,
      plan_code: dto.planCode.toUpperCase(),
      name: dto.name,
      description: dto.description,
      billing_interval: dto.billingInterval || 'MONTHLY',
      interval_count: dto.intervalCount || 1,
      currency: (dto.currency || 'USD').toUpperCase(),
      amount: Number(dto.amount),
      trial_period_days: dto.trialPeriodDays || 0,
      grace_period_days: dto.gracePeriodDays ?? 3,
      status: 'ACTIVE',
      created_at: now,
      updated_at: now,
    };

    if (this.dbService) {
      const res = await this.dbService.query<{ id: string }>(
        `INSERT INTO subscription_plans (
          id, tenant_id, plan_code, name, description, billing_interval,
          interval_count, currency, amount, trial_period_days, grace_period_days, status, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
        ON CONFLICT (tenant_id, plan_code) DO UPDATE SET
          name = EXCLUDED.name,
          description = EXCLUDED.description,
          billing_interval = EXCLUDED.billing_interval,
          interval_count = EXCLUDED.interval_count,
          currency = EXCLUDED.currency,
          amount = EXCLUDED.amount,
          trial_period_days = EXCLUDED.trial_period_days,
          grace_period_days = EXCLUDED.grace_period_days,
          status = EXCLUDED.status,
          updated_at = EXCLUDED.updated_at
        RETURNING id`,
        [
          record.id,
          record.tenant_id,
          record.plan_code,
          record.name,
          record.description || null,
          record.billing_interval,
          record.interval_count,
          record.currency,
          record.amount,
          record.trial_period_days,
          record.grace_period_days,
          record.status,
          record.created_at,
          record.updated_at,
        ],
        tenantId,
      );
      if (res.rows.length > 0) {
        record.id = res.rows[0].id;
      }
    }

    this.plans.set(record.id, record);
    this.logger.log(`Created plan ${record.plan_code} (${record.id}) for tenant ${tenantId}`);
    return record;
  }

  /**
   * Retrieves a plan by ID.
   */
  async getPlan(tenantId: string, planId: string): Promise<SubscriptionPlanRecord> {
    if (this.dbService) {
      const res = await this.dbService.query<SubscriptionPlanRecord>(
        `SELECT * FROM subscription_plans WHERE id = $1 AND tenant_id = $2`,
        [planId, tenantId],
        tenantId,
      );
      if (res.rows.length > 0) {
        return {
          ...res.rows[0],
          amount: Number(res.rows[0].amount),
          trial_period_days: Number(res.rows[0].trial_period_days),
          grace_period_days: Number(res.rows[0].grace_period_days),
          interval_count: Number(res.rows[0].interval_count),
        };
      }
    }

    const plan = this.plans.get(planId);
    if (!plan || plan.tenant_id !== tenantId) {
      throw new NotFoundException(`Subscription plan '${planId}' not found`);
    }
    return plan;
  }

  /**
   * Lists all subscription plans for a tenant.
   */
  async listPlans(tenantId: string): Promise<SubscriptionPlanRecord[]> {
    if (this.dbService) {
      const res = await this.dbService.query<SubscriptionPlanRecord>(
        `SELECT * FROM subscription_plans WHERE tenant_id = $1 ORDER BY created_at ASC`,
        [tenantId],
        tenantId,
      );
      return res.rows.map(r => ({
        ...r,
        amount: Number(r.amount),
        trial_period_days: Number(r.trial_period_days),
        grace_period_days: Number(r.grace_period_days),
        interval_count: Number(r.interval_count),
      }));
    }

    return Array.from(this.plans.values()).filter(p => p.tenant_id === tenantId);
  }

  /**
   * Creates a customer subscription, setting up trial window and initial billing period.
   */
  async createSubscription(tenantId: string, dto: CreateSubscriptionDto): Promise<SubscriptionRecord> {
    const plan = await this.getPlan(tenantId, dto.planId);
    if (plan.status !== 'ACTIVE') {
      throw new BadRequestException(`Plan '${plan.plan_code}' is not active`);
    }

    const id = `sub_${crypto.randomBytes(8).toString('hex')}`;
    const now = dto.startDate ? new Date(dto.startDate) : new Date();

    let trialStart: Date | undefined;
    let trialEnd: Date | undefined;
    let status: SubscriptionStatus = 'ACTIVE';

    if (plan.trial_period_days > 0) {
      trialStart = new Date(now.getTime());
      trialEnd = new Date(now.getTime() + plan.trial_period_days * 86400000);
      status = 'TRIALING';
    }

    const periodStart = trialEnd ? new Date(trialEnd.getTime()) : new Date(now.getTime());
    const periodEnd = this.calculateNextPeriod(periodStart, plan.billing_interval, plan.interval_count);

    const record: SubscriptionRecord = {
      id,
      tenant_id: tenantId,
      customer_id: dto.customerId,
      plan_id: plan.id,
      status,
      current_period_start: periodStart,
      current_period_end: periodEnd,
      trial_start: trialStart,
      trial_end: trialEnd,
      cancel_at_period_end: false,
      quantity: dto.quantity || 1,
      metadata: dto.metadata || {},
      created_at: now,
      updated_at: now,
    };

    if (this.dbService) {
      await this.dbService.query(
        `INSERT INTO subscriptions (
          id, tenant_id, customer_id, plan_id, status, current_period_start,
          current_period_end, trial_start, trial_end, cancel_at_period_end, quantity, metadata, created_at, updated_at
        ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)`,
        [
          record.id,
          record.tenant_id,
          record.customer_id,
          record.plan_id,
          record.status,
          record.current_period_start,
          record.current_period_end,
          record.trial_start || null,
          record.trial_end || null,
          record.cancel_at_period_end,
          record.quantity,
          JSON.stringify(record.metadata),
          record.created_at,
          record.updated_at,
        ],
        tenantId,
      );
    }

    this.subscriptions.set(record.id, record);

    if (this.outboxService) {
      await this.outboxService.enqueueEvent(
        tenantId,
        'subscription.created',
        'Subscription',
        record.id,
        {
          subscriptionId: record.id,
          customerId: record.customer_id,
          planId: record.plan_id,
          status: record.status,
          currentPeriodEnd: record.current_period_end,
        },
      );
    }

    this.logger.log(`Created subscription ${record.id} for customer ${record.customer_id}`);
    return record;
  }

  /**
   * Retrieves a subscription by ID.
   */
  async getSubscription(tenantId: string, subscriptionId: string): Promise<SubscriptionRecord> {
    if (this.dbService) {
      const res = await this.dbService.query<SubscriptionRecord>(
        `SELECT * FROM subscriptions WHERE id = $1 AND tenant_id = $2`,
        [subscriptionId, tenantId],
        tenantId,
      );
      if (res.rows.length > 0) {
        return {
          ...res.rows[0],
          quantity: Number(res.rows[0].quantity),
          current_period_start: new Date(res.rows[0].current_period_start),
          current_period_end: new Date(res.rows[0].current_period_end),
          trial_start: res.rows[0].trial_start ? new Date(res.rows[0].trial_start) : undefined,
          trial_end: res.rows[0].trial_end ? new Date(res.rows[0].trial_end) : undefined,
        };
      }
    }

    const sub = this.subscriptions.get(subscriptionId);
    if (!sub || sub.tenant_id !== tenantId) {
      throw new NotFoundException(`Subscription '${subscriptionId}' not found`);
    }
    return sub;
  }

  /**
   * Calculates mathematical proration for upgrading or downgrading plans mid-period.
   */
  async calculateProration(
    tenantId: string,
    subscriptionId: string,
    newPlanId: string,
    asOfDate?: Date,
  ): Promise<ProrationCalculation> {
    const sub = await this.getSubscription(tenantId, subscriptionId);
    const oldPlan = await this.getPlan(tenantId, sub.plan_id);
    const newPlan = await this.getPlan(tenantId, newPlanId);

    const effectiveDate = asOfDate || new Date();
    const periodStartMs = new Date(sub.current_period_start).getTime();
    const periodEndMs = new Date(sub.current_period_end).getTime();
    const effectiveMs = effectiveDate.getTime();

    const totalDurationMs = Math.max(1, periodEndMs - periodStartMs);
    const remainingMs = Math.max(0, Math.min(totalDurationMs, periodEndMs - effectiveMs));
    const unusedFraction = Number((remainingMs / totalDurationMs).toFixed(6));

    const creditForOldPlan = Number((oldPlan.amount * sub.quantity * unusedFraction).toFixed(2));
    const chargeForNewPlan = Number((newPlan.amount * sub.quantity * unusedFraction).toFixed(2));
    const proratedNetDue = Math.max(0, Number((chargeForNewPlan - creditForOldPlan).toFixed(2)));

    return {
      oldPlanAmount: oldPlan.amount,
      newPlanAmount: newPlan.amount,
      unusedFraction,
      creditForOldPlan,
      chargeForNewPlan,
      proratedNetDue,
      effectiveDate,
    };
  }

  /**
   * Upgrades or downgrades a subscription with prorated invoice generation.
   */
  async upgradeSubscription(
    tenantId: string,
    subscriptionId: string,
    dto: UpgradeSubscriptionDto,
  ): Promise<{ subscription: SubscriptionRecord; invoice?: SubscriptionInvoiceRecord; proration: ProrationCalculation }> {
    const sub = await this.getSubscription(tenantId, subscriptionId);
    const proration = await this.calculateProration(tenantId, subscriptionId, dto.newPlanId);

    let invoice: SubscriptionInvoiceRecord | undefined;
    const now = new Date();

    if (dto.prorate !== false && proration.proratedNetDue > 0) {
      const invoiceId = `inv_${crypto.randomBytes(8).toString('hex')}`;
      const invoiceNumber = `PRORATED-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

      invoice = {
        id: invoiceId,
        tenant_id: tenantId,
        subscription_id: sub.id,
        customer_id: sub.customer_id,
        invoice_number: invoiceNumber,
        period_start: proration.effectiveDate,
        period_end: sub.current_period_end,
        subtotal: proration.proratedNetDue,
        tax_amount: 0,
        total_amount: proration.proratedNetDue,
        currency: 'USD',
        status: 'PAID', // Instant settlement for upgrade delta
        attempt_count: 1,
        paid_at: now,
        created_at: now,
        updated_at: now,
      };

      if (this.dbService) {
        await this.dbService.query(
          `INSERT INTO subscription_invoices (
            id, tenant_id, subscription_id, customer_id, invoice_number, period_start, period_end,
            subtotal, tax_amount, total_amount, currency, status, attempt_count, paid_at, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
          [
            invoice.id,
            invoice.tenant_id,
            invoice.subscription_id,
            invoice.customer_id,
            invoice.invoice_number,
            invoice.period_start,
            invoice.period_end,
            invoice.subtotal,
            invoice.tax_amount,
            invoice.total_amount,
            invoice.currency,
            invoice.status,
            invoice.attempt_count,
            invoice.paid_at,
            invoice.created_at,
            invoice.updated_at,
          ],
          tenantId,
        );
      }
      this.invoices.set(invoice.id, invoice);
    }

    sub.plan_id = dto.newPlanId;
    sub.updated_at = now;

    if (this.dbService) {
      await this.dbService.query(
        `UPDATE subscriptions SET plan_id = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
        [dto.newPlanId, now, subscriptionId, tenantId],
        tenantId,
      );
    }

    this.subscriptions.set(subscriptionId, sub);

    if (this.outboxService) {
      await this.outboxService.enqueueEvent(
        tenantId,
        'subscription.upgraded',
        'Subscription',
        sub.id,
        {
          subscriptionId: sub.id,
          newPlanId: dto.newPlanId,
          proratedNetDue: proration.proratedNetDue,
        },
      );
    }

    return { subscription: sub, invoice, proration };
  }

  /**
   * Executes a recurring billing batch, generating invoices for due subscriptions and rolling periods forward.
   */
  async processBillingRun(tenantId: string, asOfDate?: Date): Promise<{ processedCount: number; invoices: SubscriptionInvoiceRecord[] }> {
    const cutOff = asOfDate || new Date();
    const generatedInvoices: SubscriptionInvoiceRecord[] = [];

    // Get candidate subscriptions
    let candidates: SubscriptionRecord[] = [];
    if (this.dbService) {
      const res = await this.dbService.query<SubscriptionRecord>(
        `SELECT * FROM subscriptions 
         WHERE tenant_id = $1 
         AND status IN ('ACTIVE', 'TRIALING') 
         AND current_period_end <= $2`,
        [tenantId, cutOff],
        tenantId,
      );
      candidates = res.rows.map(r => ({
        ...r,
        quantity: Number(r.quantity),
        current_period_start: new Date(r.current_period_start),
        current_period_end: new Date(r.current_period_end),
      }));
    } else {
      candidates = Array.from(this.subscriptions.values()).filter(
        s => s.tenant_id === tenantId && (s.status === 'ACTIVE' || s.status === 'TRIALING') && new Date(s.current_period_end) <= cutOff,
      );
    }

    for (const sub of candidates) {
      const plan = await this.getPlan(tenantId, sub.plan_id);
      const nextStart = new Date(sub.current_period_end);
      const nextEnd = this.calculateNextPeriod(nextStart, plan.billing_interval, plan.interval_count);

      const invoiceId = `inv_${crypto.randomBytes(8).toString('hex')}`;
      const invoiceNumber = `SUB-INV-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      const subtotal = Number((plan.amount * sub.quantity).toFixed(2));
      const now = new Date();

      const invoice: SubscriptionInvoiceRecord = {
        id: invoiceId,
        tenant_id: tenantId,
        subscription_id: sub.id,
        customer_id: sub.customer_id,
        invoice_number: invoiceNumber,
        period_start: nextStart,
        period_end: nextEnd,
        subtotal,
        tax_amount: 0,
        total_amount: subtotal,
        currency: plan.currency,
        status: 'PAID', // Auto-charge success for standard recurring cycle
        attempt_count: 1,
        paid_at: now,
        created_at: now,
        updated_at: now,
      };

      if (this.dbService) {
        await this.dbService.query(
          `INSERT INTO subscription_invoices (
            id, tenant_id, subscription_id, customer_id, invoice_number, period_start, period_end,
            subtotal, tax_amount, total_amount, currency, status, attempt_count, paid_at, created_at, updated_at
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)`,
          [
            invoice.id,
            invoice.tenant_id,
            invoice.subscription_id,
            invoice.customer_id,
            invoice.invoice_number,
            invoice.period_start,
            invoice.period_end,
            invoice.subtotal,
            invoice.tax_amount,
            invoice.total_amount,
            invoice.currency,
            invoice.status,
            invoice.attempt_count,
            invoice.paid_at,
            invoice.created_at,
            invoice.updated_at,
          ],
          tenantId,
        );

        // Advance subscription period
        await this.dbService.query(
          `UPDATE subscriptions 
           SET status = 'ACTIVE', current_period_start = $1, current_period_end = $2, updated_at = $3 
           WHERE id = $4 AND tenant_id = $5`,
          [nextStart, nextEnd, now, sub.id, tenantId],
          tenantId,
        );
      }

      sub.status = 'ACTIVE';
      sub.current_period_start = nextStart;
      sub.current_period_end = nextEnd;
      sub.updated_at = now;

      this.subscriptions.set(sub.id, sub);
      this.invoices.set(invoice.id, invoice);
      generatedInvoices.push(invoice);

      if (this.outboxService) {
        await this.outboxService.enqueueEvent(
          tenantId,
          'subscription.invoice_generated',
          'SubscriptionInvoice',
          invoice.id,
          {
            invoiceId: invoice.id,
            subscriptionId: sub.id,
            amount: invoice.total_amount,
            periodEnd: nextEnd,
          },
        );
      }
    }

    return { processedCount: generatedInvoices.length, invoices: generatedInvoices };
  }

  /**
   * Records a payment failure and applies the automated dunning retry backoff policy.
   */
  async handlePaymentFailure(
    tenantId: string,
    invoiceId: string,
    dto: RecordPaymentFailureDto,
  ): Promise<DunningResult> {
    let invoice: SubscriptionInvoiceRecord | undefined;
    if (this.dbService) {
      const res = await this.dbService.query<SubscriptionInvoiceRecord>(
        `SELECT * FROM subscription_invoices WHERE id = $1 AND tenant_id = $2`,
        [invoiceId, tenantId],
        tenantId,
      );
      if (res.rows.length > 0) invoice = res.rows[0];
    } else {
      invoice = this.invoices.get(invoiceId);
    }

    if (!invoice || invoice.tenant_id !== tenantId) {
      throw new NotFoundException(`Subscription invoice '${invoiceId}' not found`);
    }

    const sub = await this.getSubscription(tenantId, invoice.subscription_id);
    const newAttemptCount = (invoice.attempt_count || 0) + 1;
    const maxAttempts = 3;
    const isExceeded = newAttemptCount >= maxAttempts;
    const now = new Date();

    let nextRetry: Date | undefined;
    let newSubStatus: SubscriptionStatus = 'PAST_DUE';
    let newInvStatus: InvoiceStatus = invoice.status;

    if (!isExceeded) {
      // Exponential backoff: +24h * 2^(attempt - 1)
      const delayHours = 24 * Math.pow(2, newAttemptCount - 1);
      nextRetry = new Date(now.getTime() + delayHours * 3600000);
      newSubStatus = 'PAST_DUE';
    } else {
      newSubStatus = 'CANCELED';
      newInvStatus = 'FAILED';
    }

    invoice.attempt_count = newAttemptCount;
    invoice.next_retry_at = nextRetry;
    invoice.failure_reason = dto.failureReason;
    invoice.status = newInvStatus;
    invoice.updated_at = now;

    sub.status = newSubStatus;
    sub.updated_at = now;

    if (this.dbService) {
      await this.dbService.query(
        `UPDATE subscription_invoices 
         SET attempt_count = $1, next_retry_at = $2, failure_reason = $3, status = $4, updated_at = $5 
         WHERE id = $6 AND tenant_id = $7`,
        [newAttemptCount, nextRetry || null, dto.failureReason, newInvStatus, now, invoice.id, tenantId],
        tenantId,
      );

      await this.dbService.query(
        `UPDATE subscriptions SET status = $1, updated_at = $2 WHERE id = $3 AND tenant_id = $4`,
        [newSubStatus, now, sub.id, tenantId],
        tenantId,
      );
    }

    this.invoices.set(invoice.id, invoice);
    this.subscriptions.set(sub.id, sub);

    if (this.outboxService) {
      await this.outboxService.enqueueEvent(
        tenantId,
        isExceeded ? 'subscription.dunning_exhausted' : 'subscription.payment_retried',
        'Subscription',
        sub.id,
        {
          subscriptionId: sub.id,
          invoiceId: invoice.id,
          attemptCount: newAttemptCount,
          status: newSubStatus,
        },
      );
    }

    return {
      invoiceId: invoice.id,
      attemptCount: newAttemptCount,
      isMaxAttemptsExceeded: isExceeded,
      subscriptionStatus: newSubStatus,
      nextRetryAt: nextRetry,
    };
  }

  /**
   * Cancels a subscription immediately or at the end of the current billing cycle.
   */
  async cancelSubscription(
    tenantId: string,
    subscriptionId: string,
    immediately = false,
  ): Promise<SubscriptionRecord> {
    const sub = await this.getSubscription(tenantId, subscriptionId);
    const now = new Date();

    if (immediately) {
      sub.status = 'CANCELED';
      sub.canceled_at = now;
      sub.cancel_at_period_end = false;
    } else {
      sub.cancel_at_period_end = true;
    }
    sub.updated_at = now;

    if (this.dbService) {
      await this.dbService.query(
        `UPDATE subscriptions 
         SET status = $1, cancel_at_period_end = $2, canceled_at = $3, updated_at = $4 
         WHERE id = $5 AND tenant_id = $6`,
        [sub.status, sub.cancel_at_period_end, sub.canceled_at || null, now, subscriptionId, tenantId],
        tenantId,
      );
    }

    this.subscriptions.set(subscriptionId, sub);

    if (this.outboxService) {
      await this.outboxService.enqueueEvent(
        tenantId,
        'subscription.canceled',
        'Subscription',
        sub.id,
        {
          subscriptionId: sub.id,
          status: sub.status,
          cancelAtPeriodEnd: sub.cancel_at_period_end,
        },
      );
    }

    return sub;
  }
}
