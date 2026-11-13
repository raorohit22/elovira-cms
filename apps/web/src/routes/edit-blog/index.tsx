/**
 * @file index.tsx
 * @description Content - Edit Blog route orchestrator matching edit-blog.html.
 *
 * @module routes/edit-blog/index
 */

import { createFileRoute } from "@tanstack/react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { BlogFormView } from "@/features/blogs/components/form/BlogFormView";
import { INITIAL_BLOG_POSTS } from "@/features/blogs/data/mock-blogs";

export const Route = createFileRoute("/edit-blog/")({
  component: EditBlogPage,
});

function EditBlogPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Edit Blog"
        breadcrumb={[
          { title: "Content" },
          { title: "Blogs", path: "/blogs" },
          { title: "Edit Blog" },
        ]}
      />

      {/* Main Blog Edit Form with Initial Post Pre-populated */}
      <BlogFormView mode="edit" initialBlog={INITIAL_BLOG_POSTS[0]} />
    </div>
  );
}
