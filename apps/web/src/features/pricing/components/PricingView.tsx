/**
 * @file PricingView.tsx
 * @description Main pricing tier layout and subscription management view matching pricing.html.
 *
 * Supports:
 * - Monthly vs Annually billing toggle with savings incentives
 * - Responsive 3-tier card layout (Basic, Premium, Enterprise)
 * - Interactive checkout modal with card authorization
 * - Enterprise toast confirmations
 *
 * @module features/pricing/components/PricingView
 */

import React, { useState } from "react";
import { Check, HelpCircle } from "lucide-react";
import { PricingCard } from "./PricingCard";
import { PricingPlanModal } from "./PricingPlanModal";
import { useCmsPricingPlans } from "@/lib/hooks/use-cms-support";
import type { PricingPlan, BillingCycle } from "../types/pricing";

export const PricingView: React.FC = () => {
  const { data: plans = [] } = useCmsPricingPlans();
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [selectedPlan, setSelectedPlan] = useState<PricingPlan | null>(null);
  const [notification, setNotification] = useState<string | null>(null);

  const handleSelectPlan = (plan: PricingPlan) => {
    setSelectedPlan(plan);
  };

  const handleSubscriptionSuccess = (planName: string) => {
    setNotification(`Successfully subscribed to the ${planName} Plan!`);
    setTimeout(() => setNotification(null), 4000);
  };

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {notification && (
        <div className="p-3 text-xs bg-emerald-50 text-emerald-800 dark:bg-emerald-950/40 dark:text-emerald-300 rounded-xs border border-emerald-200 dark:border-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
          <span>{notification}</span>
        </div>
      )}

      {/* Billing Cycle Switcher */}
      <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
        <div className="inline-flex items-center p-1 bg-slate-100 dark:bg-slate-800 rounded-xs border border-slate-200 dark:border-slate-700">
          <button
            type="button"
            onClick={() => setBillingCycle("monthly")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-xs transition-colors ${
              billingCycle === "monthly"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Monthly Billing
          </button>
          <button
            type="button"
            onClick={() => setBillingCycle("annually")}
            className={`px-4 py-1.5 text-xs font-semibold rounded-xs transition-colors flex items-center gap-1.5 ${
              billingCycle === "annually"
                ? "bg-white dark:bg-slate-900 text-slate-900 dark:text-white shadow-xs"
                : "text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white"
            }`}
          >
            Annual Billing
            <span className="text-[10px] bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.2 rounded-xs font-bold">
              Save 20%
            </span>
          </button>
        </div>
      </div>

      {/* Pricing Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 pt-2">
        {plans.map((plan) => (
          <PricingCard
            key={plan.id}
            plan={plan}
            billingCycle={billingCycle}
            onSelectPlan={handleSelectPlan}
          />
        ))}
      </div>

      {/* Enterprise Guarantees / FAQ Note */}
      <div className="border border-slate-200 dark:border-slate-800 rounded-xs p-4 bg-slate-50/50 dark:bg-slate-900/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500 dark:text-slate-400">
        <div className="flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-slate-400 shrink-0" />
          <span>Need custom clinic licensing or dedicated HIPAA-compliant infrastructure?</span>
        </div>
        <a
          href="/contact-messages"
          className="text-primary hover:underline font-semibold shrink-0"
        >
          Contact Healthcare Sales &rarr;
        </a>
      </div>

      {/* Checkout Modal */}
      <PricingPlanModal
        isOpen={!!selectedPlan}
        plan={selectedPlan}
        billingCycle={billingCycle}
        onClose={() => setSelectedPlan(null)}
        onSuccess={handleSubscriptionSuccess}
      />
    </div>
  );
};
