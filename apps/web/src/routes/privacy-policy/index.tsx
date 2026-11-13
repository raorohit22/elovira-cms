/**
 * @file index.tsx
 * @description Pages - Privacy Policy route orchestrator matching privacy-policy.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Privacy Policy"
 * - PrivacyPolicyView presentation component with enterprise policy layout and HIPAA disclosures
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module routes/privacy-policy/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { PrivacyPolicyView } from "@/features/privacy-policy/components/PrivacyPolicyView";

export const Route = createFileRoute("/privacy-policy/")({
  component: PrivacyPolicyPage,
});

function PrivacyPolicyPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Privacy Policy"
        breadcrumb={[{ title: "Pages" }, { title: "Privacy Policy" }]}
      />

      {/* Main Privacy Policy Presentation View */}
      <PrivacyPolicyView />
    </div>
  );
}
