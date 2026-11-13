/**
 * @file PricingCard.tsx
 * @description Single subscription tier card component matching pricing.html.
 *
 * @module features/pricing/components/PricingCard
 */

import React from "react";
import { Check, X, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { PricingPlan, BillingCycle } from "../types/pricing";

interface PricingCardProps {
  plan: PricingPlan;
  billingCycle: BillingCycle;
  onSelectPlan: (plan: PricingPlan) => void;
}

export const PricingCard: React.FC<PricingCardProps> = ({
  plan,
  billingCycle,
  onSelectPlan,
}) => {
  const currentPrice =
    billingCycle === "monthly" ? plan.monthlyPrice : Math.round(plan.yearlyPrice / 12);

  return (
    <div
      className={`border rounded-xs p-5 flex flex-col justify-between bg-white dark:bg-slate-900 shadow-xs transition-all relative ${
        plan.isPopular
          ? "border-primary ring-1 ring-primary/30"
          : "border-slate-200 dark:border-slate-800"
      }`}
    >
      {/* Popular Tier Highlight Ribbon */}
      {plan.isPopular && (
        <div className="absolute -top-3 right-4">
          <Badge className="bg-primary text-white text-[10px] font-semibold tracking-wider uppercase px-2 py-0.5 shadow-xs">
            Most Popular
          </Badge>
        </div>
      )}

      {/* Top Header & Pricing Block */}
      <div className="space-y-4">
        <div>
          <h4 className="text-lg font-bold text-slate-900 dark:text-slate-100 mb-0.5">
            {plan.name}
          </h4>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            {plan.tagline}
          </p>
        </div>

        {/* Price Figure */}
        <div className="space-y-1">
          <div className="flex items-baseline gap-1">
            <span className="text-3xl font-extrabold text-slate-900 dark:text-slate-100">
              ${currentPrice}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">
              /{billingCycle === "monthly" ? "Month" : "Mo"}
            </span>
          </div>

          {/* Strikethrough comparison & discount */}
          {plan.originalMonthlyPrice && plan.discountBadge && (
            <div className="flex items-center gap-2 text-xs">
              <span className="line-through text-slate-400">
                ${plan.originalMonthlyPrice}/mo
              </span>
              <span className="text-emerald-600 dark:text-emerald-400 font-semibold text-[11px]">
                {plan.discountBadge}
              </span>
            </div>
          )}

          <p className="text-[11px] text-slate-400 dark:text-slate-500">
            Including GST. Billed {billingCycle === "monthly" ? "Monthly" : "Annually"}
          </p>
        </div>

        {/* CTA Choose Plan Button */}
        <Button
          type="button"
          variant={plan.buttonVariant === "primary" ? "default" : "outline"}
          onClick={() => onSelectPlan(plan)}
          className={`w-full h-9 rounded-sm flex items-center justify-center gap-1.5 text-xs font-semibold shadow-xs ${
            plan.buttonVariant === "primary"
              ? "bg-primary text-white hover:bg-primary/95"
              : "border-primary text-primary hover:bg-primary/5"
          }`}
        >
          <ShoppingCart className="w-3.5 h-3.5" />
          {plan.buttonText}
        </Button>

        {/* Feature List */}
        <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-2.5">
          {plan.features.map((feature, idx) => (
            <div key={idx} className="flex items-start gap-2.5 text-xs">
              {feature.isIncluded ? (
                <div className="w-4 h-4 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                  <Check className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              ) : (
                <div className="w-4 h-4 rounded-full bg-rose-100 text-rose-600 dark:bg-rose-950/40 dark:text-rose-400 flex items-center justify-center shrink-0 mt-0.5">
                  <X className="w-2.5 h-2.5 stroke-[3]" />
                </div>
              )}
              <span
                className={
                  feature.isIncluded
                    ? "text-slate-700 dark:text-slate-300"
                    : "text-slate-400 dark:text-slate-500"
                }
              >
                {feature.title}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
