/**
 * @file blog.ts
 * @description Type definitions for blog posts, categories, and comments matching the blogs suite.
 *
 * @module features/blogs/types/blog
 */

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  category: string;
  excerpt: string;
  content: string;
  featureImage: string;
  tags: string[];
  createdOn: string;
  author?: {
    name: string;
    avatar: string;
    role: string;
  };
}

export interface BlogCategory {
  id: string;
  name: string;
  createdOn: string;
  status: "Active" | "Inactive";
}

export interface BlogComment {
  id: string;
  customerName: string;
  customerAvatar: string;
  email: string;
  comment: string;
  createdOn: string;
  status: "Publish" | "Unpublish";
}
