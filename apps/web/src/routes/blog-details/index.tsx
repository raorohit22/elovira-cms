/**
 * @file index.tsx
 * @description Content - Blog Details route orchestrator matching blog-details.html.
 *
 * @module routes/blog-details/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { BlogDetailsView } from "@/features/blogs/components/details/BlogDetailsView";

export const Route = createFileRoute("/blog-details/")({
  component: BlogDetailsPage,
});

function BlogDetailsPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Blog Details"
        breadcrumb={[
          { title: "Content" },
          { title: "Blogs", path: "/blogs" },
          { title: "Blog Details" },
        ]}
      />

      {/* Main Blog Details View */}
      <BlogDetailsView />
    </div>
  );
}
