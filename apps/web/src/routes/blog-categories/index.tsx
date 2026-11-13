/**
 * @file index.tsx
 * @description Content - Blog Categories route orchestrator matching blog-categories.html.
 *
 * @module routes/blog-categories/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { BlogCategoriesTableView } from "@/features/blogs/components/categories/BlogCategoriesTableView";

export const Route = createFileRoute("/blog-categories/")({
  component: BlogCategoriesPage,
});

function BlogCategoriesPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Categories"
        breadcrumb={[
          { title: "Content" },
          { title: "Blogs", path: "/blogs" },
          { title: "Categories" },
        ]}
      />

      {/* Main Blog Categories Table View */}
      <BlogCategoriesTableView />
    </div>
  );
}
