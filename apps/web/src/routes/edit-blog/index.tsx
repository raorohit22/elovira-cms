/**
 * @file index.tsx
 * @description Content - Edit Blog route wired to live `/clinic/cms/blogs/:id`.
 * @module routes/edit-blog/index
 */

import { useSearchParams } from "react-router";
import { PageHeader } from "@/components/common/PageHeader";
import { BlogFormView } from "@/features/blogs/components/form/BlogFormView";
import { useCmsBlog } from "@/lib/hooks/use-cms-support";

export default function EditBlogPage() {
  const [searchParams] = useSearchParams();
  const blogId = searchParams.get("id") || undefined;
  const { data: blog, isLoading } = useCmsBlog(blogId);

  return (
    <div className="space-y-4">
      <PageHeader
        title="Edit Blog"
        breadcrumb={[
          { title: "Content" },
          { title: "Blogs", path: "/blogs" },
          { title: "Edit Blog" },
        ]}
      />

      {isLoading || !blog ? (
        <div className="py-10 text-center text-xs text-slate-500">
          {isLoading ? "Loading article..." : "Blog post not found."}
        </div>
      ) : (
        <BlogFormView mode="edit" initialBlog={blog} />
      )}
    </div>
  );
}
