/**
 * @file index.tsx
 * @description Pages - Coming Soon route orchestrator matching coming-soon.html without countdown timer.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Pages / Coming Soon"
 * - ComingSoonView presentation component with brand illustration and newsletter subscription
 * - Standardized design tokens: rounded-xs card/inputs, rounded-sm buttons, shadow-xs
 *
 * @module routes/coming-soon/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { ComingSoonView } from "@/features/coming-soon/components/ComingSoonView";

export const Route = createFileRoute("/coming-soon/")({
  component: ComingSoonPage,
});

function ComingSoonPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Coming Soon"
        breadcrumb={[{ title: "Pages" }, { title: "Coming Soon" }]}
      />

      {/* Main Coming Soon Presentation View (without countdown timer) */}
      <ComingSoonView />
    </div>
  );
}
