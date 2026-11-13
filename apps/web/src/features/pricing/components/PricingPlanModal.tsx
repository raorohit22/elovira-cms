/**
 * @file PricingPlanModal.tsx
 * @description Checkout and subscription confirmation modal matching data-bs-target="#checkout".
 *
 * @module features/pricing/components/PricingPlanModal
 */

import React, { useState } from "react";
import { Modal } from "@/components/ui/modal";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { CreditCard, ShieldCheck, Check } from "lucide-react";
import type { PricingPlan, BillingCycle } from "../types/pricing";

interface PricingPlanModalProps {
  isOpen: boolean;
  plan: PricingPlan | null;
  billingCycle: BillingCycle;
  onClose: () => void;
  onSuccess: (planName: string) => void;
}

export const PricingPlanModal: React.FC<PricingPlanModalProps> = ({
  isOpen,
  plan,
  billingCycle,
  onClose,
  onSuccess,
}) => {
  const [cardName, setCardName] = useState("Brian Johnson");
  const [cardNumber, setCardNumber] = useState("•••• •••• •••• 4242");
  const [expiry, setExpiry] = useState("12/28");
  const [cvv, setCvv] = useState("123");
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!plan) return null;

  const currentPrice =
    billingCycle === "monthly" ? plan.monthlyPrice : Math.round(plan.yearlyPrice / 12);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setTimeout(() => {
      setIsSubmitting(false);
      onSuccess(plan.name);
      onClose();
    }, 600);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Complete Your Subscription"
      className="max-w-md"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Selected Plan Summary Banner */}
        <div className="p-3.5 bg-slate-50 dark:bg-slate-800/80 rounded-xs border border-slate-200 dark:border-slate-700 flex items-center justify-between">
          <div>
            <h5 className="text-xs font-bold text-slate-900 dark:text-slate-100 uppercase tracking-wide">
              {plan.name} Plan
            </h5>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 capitalize">
              Billed {billingCycle}
            </p>
          </div>
          <div className="text-right">
            <span className="text-lg font-bold text-slate-900 dark:text-slate-100">
              ${currentPrice}
            </span>
            <span className="text-xs text-slate-500 dark:text-slate-400">/mo</span>
          </div>
        </div>

        {/* Free plan bypass or Card Details */}
        {plan.monthlyPrice === 0 ? (
          <div className="p-4 text-center space-y-2">
            <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950/40 dark:text-emerald-400 flex items-center justify-center mx-auto">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-600 dark:text-slate-300">
              The Basic Plan is completely free. No credit card is required to start!
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Cardholder Name <span className="text-rose-500">*</span>
              </Label>
              <Input
                type="text"
                value={cardName}
                onChange={(e) => setCardName(e.target.value)}
                className="h-9 text-xs rounded-xs"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Card Number <span className="text-rose-500">*</span>
              </Label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <CreditCard className="w-4 h-4" />
                </div>
                <Input
                  type="text"
                  value={cardNumber}
                  onChange={(e) => setCardNumber(e.target.value)}
                  className="pl-9 h-9 text-xs rounded-xs"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Expiry (MM/YY) <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="text"
                  placeholder="MM/YY"
                  value={expiry}
                  onChange={(e) => setExpiry(e.target.value)}
                  className="h-9 text-xs rounded-xs"
                  required
                />
              </div>
              <div className="space-y-1.5">
                <Label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  CVV / CVC <span className="text-rose-500">*</span>
                </Label>
                <Input
                  type="password"
                  maxLength={4}
                  placeholder="•••"
                  value={cvv}
                  onChange={(e) => setCvv(e.target.value)}
                  className="h-9 text-xs rounded-xs"
                  required
                />
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 dark:text-slate-500 pt-1">
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>SSL 256-bit encrypted medical transaction protection</span>
        </div>

        {/* Modal Actions */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-slate-800">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="rounded-sm"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            size="sm"
            disabled={isSubmitting}
            className="rounded-sm bg-primary text-white"
          >
            {isSubmitting
              ? "Processing..."
              : plan.monthlyPrice === 0
              ? "Confirm Free Plan"
              : `Pay $${currentPrice}/mo`}
          </Button>
        </div>
      </form>
    </Modal>
  );
};
