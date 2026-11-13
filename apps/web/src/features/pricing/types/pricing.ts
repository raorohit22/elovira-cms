/**
 * @file pricing.ts
 * @description Type definitions for subscription pricing plans and checkout models matching pricing.html.
 *
 * @module features/pricing/types/pricing
 */

export interface PricingFeature {
  title: string;
  isIncluded: boolean;
}

export interface PricingPlan {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  yearlyPrice: number;
  originalMonthlyPrice?: number;
  originalYearlyPrice?: number;
  discountBadge?: string;
  isPopular?: boolean;
  buttonVariant: "outline" | "primary";
  buttonText: string;
  features: PricingFeature[];
}

export type BillingCycle = "monthly" | "annually";
