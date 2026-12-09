/**
 * @file index.tsx
 * @description Content - Add Blog route orchestrator matching add-blog.html.
 *
 * @module routes/add-blog/index
 */

import { PageHeader } from "@/components/common/PageHeader";
import { BlogFormView } from "@/features/blogs/components/form/BlogFormView";

export default function AddBlogPage() {
  return (
    <div className="space-y-4">
      {/* Clean PageHeader with Breadcrumbs */}
      <PageHeader
        title="Add Blog"
        breadcrumb={[
          { title: "Content" },
          { title: "Blogs", path: "/blogs" },
          { title: "Add Blog" },
        ]}
      />

      {/* Main Blog Creation Form */}
      <BlogFormView mode="create" />
    </div>
  );
}
