/**
 * Core domain types and enumerations for the Subscription & Recurring Billing engine.
 */

export type BillingInterval = 'DAILY' | 'WEEKLY' | 'MONTHLY' | 'ANNUAL';
export type SubscriptionStatus = 'TRIALING' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'UNPAID' | 'PAUSED';
export type InvoiceStatus = 'DRAFT' | 'PAID' | 'FAILED' | 'VOID';

export interface SubscriptionPlanRecord {
  id: string;
  tenant_id: string;
  plan_code: string;
  name: string;
  description?: string;
  billing_interval: BillingInterval;
  interval_count: number;
  currency: string;
  amount: number;
  trial_period_days: number;
  grace_period_days: number;
  status: 'ACTIVE' | 'INACTIVE' | 'ARCHIVED';
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionRecord {
  id: string;
  tenant_id: string;
  customer_id: string;
  plan_id: string;
  status: SubscriptionStatus;
  current_period_start: Date;
  current_period_end: Date;
  trial_start?: Date;
  trial_end?: Date;
  cancel_at_period_end: boolean;
  canceled_at?: Date;
  paused_at?: Date;
  resume_at?: Date;
  quantity: number;
  metadata?: Record<string, unknown>;
  created_at: Date;
  updated_at: Date;
}

export interface SubscriptionInvoiceRecord {
  id: string;
  tenant_id: string;
  subscription_id: string;
  customer_id: string;
  invoice_number: string;
  period_start: Date;
  period_end: Date;
  subtotal: number;
  tax_amount: number;
  total_amount: number;
  currency: string;
  status: InvoiceStatus;
  attempt_count: number;
  next_retry_at?: Date;
  paid_at?: Date;
  failure_reason?: string;
  created_at: Date;
  updated_at: Date;
}

export interface ProrationCalculation {
  oldPlanAmount: number;
  newPlanAmount: number;
  unusedFraction: number;
  creditForOldPlan: number;
  chargeForNewPlan: number;
  proratedNetDue: number;
  effectiveDate: Date;
}

export interface DunningResult {
  invoiceId: string;
  attemptCount: number;
  isMaxAttemptsExceeded: boolean;
  subscriptionStatus: SubscriptionStatus;
  nextRetryAt?: Date;
}
