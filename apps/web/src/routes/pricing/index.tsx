/**
 * @file index.tsx
 * @description Pages - Pricing route orchestrator matching pricing.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Pricing"
 * - PricingView presentation component with 3-tier subscription cards & checkout modal
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module routes/pricing/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PricingView } from "@/features/pricing/components/PricingView";

export const Route = createFileRoute("/pricing/")({
  component: PricingPage,
});

function PricingPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Pricing"
        breadcrumb={[{ title: "Pages" }, { title: "Pricing" }]}
      />

      {/* Main Pricing Presentation View */}
      <PricingView />
    </div>
  );
}
