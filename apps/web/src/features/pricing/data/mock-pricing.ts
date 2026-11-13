/**
 * @file mock-pricing.ts
 * @description Default pricing tiers and feature entitlements matching pricing.html.
 *
 * @module features/pricing/data/mock-pricing
 */

import type { PricingPlan } from "../types/pricing";

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: "plan-basic",
    name: "Basic",
    tagline: "Ideal for small practices",
    monthlyPrice: 0,
    yearlyPrice: 0,
    buttonVariant: "outline",
    buttonText: "Choose Plan",
    features: [
      { title: "Patient registration & scheduling", isIncluded: true },
      { title: "Email/SMS appointment reminders", isIncluded: true },
      { title: "Appointment scheduling (limited)", isIncluded: true },
      { title: "Basic electronic medical records (EMR)", isIncluded: true },
      { title: "Limited appointments", isIncluded: false },
      { title: "Business-hours-only support", isIncluded: false },
    ],
  },
  {
    id: "plan-premium",
    name: "Premium",
    tagline: "Ideal for small practices",
    monthlyPrice: 50,
    yearlyPrice: 480,
    originalMonthlyPrice: 55,
    discountBadge: "Save 5%",
    isPopular: true,
    buttonVariant: "primary",
    buttonText: "Choose Plan",
    features: [
      { title: "Role-based staff access", isIncluded: true },
      { title: "Basic telemedicine/video consultation", isIncluded: true },
      { title: "Unlimited appointments", isIncluded: true },
      { title: "Priority customer support", isIncluded: true },
      { title: "Advanced AI diagnostics", isIncluded: false },
      { title: "Lab test ordering & results tracking", isIncluded: false },
    ],
  },
  {
    id: "plan-enterprise",
    name: "Enterprise",
    tagline: "Ideal for small practices",
    monthlyPrice: 99,
    yearlyPrice: 960,
    originalMonthlyPrice: 110,
    discountBadge: "Save 10%",
    buttonVariant: "outline",
    buttonText: "Choose Plan",
    features: [
      { title: "All Basic features", isIncluded: true },
      { title: "Unlimited appointments", isIncluded: true },
      { title: "Billing & invoicing", isIncluded: true },
      { title: "Basic electronic medical records (EMR)", isIncluded: true },
      { title: "Detailed EMR with templates", isIncluded: false },
      { title: "Multi-language support", isIncluded: false },
    ],
  },
];
