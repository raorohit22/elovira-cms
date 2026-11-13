/**
 * @file index.tsx
 * @description Content - Blogs route orchestrator matching blogs.html.
 *
 * Implements:
 * - Clean PageHeader with breadcrumb navigation: "Content / Blogs"
 * - BlogsListView presentation component with 3-column responsive grid & deletion workflows
 * - Standardized enterprise tokens: rounded-xs card, rounded-sm buttons, shadow-xs
 *
 * @module routes/blogs/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { BlogsListView } from "@/features/blogs/components/list/BlogsListView";

export const Route = createFileRoute("/blogs/")({
  component: BlogsPage,
});

function BlogsPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Blogs"
        breadcrumb={[{ title: "Content" }, { title: "Blogs" }]}
      />

      {/* Main Blogs List View */}
      <BlogsListView />
    </div>
  );
}
