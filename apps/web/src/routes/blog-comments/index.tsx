/**
 * @file index.tsx
 * @description Content - Blog Comments route orchestrator matching blog-comments.html.
 *
 * @module routes/blog-comments/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { BlogCommentsTableView } from "@/features/blogs/components/comments/BlogCommentsTableView";

export const Route = createFileRoute("/blog-comments/")({
  component: BlogCommentsPage,
});

function BlogCommentsPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Comments"
        breadcrumb={[
          { title: "Content" },
          { title: "Blogs", path: "/blogs" },
          { title: "Comments" },
        ]}
      />

      {/* Main Blog Comments Table View */}
      <BlogCommentsTableView />
    </div>
  );
}
