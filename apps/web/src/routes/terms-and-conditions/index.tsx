/**
 * @file index.tsx
 * @description Pages - Terms & Conditions route orchestrator matching terms-and-conditions.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Terms & Conditions"
 * - TermsAndConditionsView presentation component with enterprise legal layout and HIPAA clauses
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module routes/terms-and-conditions/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { TermsAndConditionsView } from "@/features/terms-and-conditions/components/TermsAndConditionsView";

export const Route = createFileRoute("/terms-and-conditions/")({
  component: TermsAndConditionsPage,
});

function TermsAndConditionsPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Terms & Conditions"
        breadcrumb={[{ title: "Pages" }, { title: "Terms & Conditions" }]}
      />

      {/* Main Terms & Conditions Presentation View */}
      <TermsAndConditionsView />
    </div>
  );
}
