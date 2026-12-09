/**
 * @fileoverview CMS & Support React Query Hooks
 * @module lib/hooks/use-cms-support
 * @description Live CRUD hooks for `/clinic/cms/*` and `/clinic/support/*`.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { BlogCategory, BlogComment, BlogPost } from '@/features/blogs/types/blog';
import type { FaqItem } from '@/features/content/faq/types/faq';
import type { PageItem } from '@/features/content/pages/types/page';
import type { TestimonialItem } from '@/features/content/testimonials/types/testimonial';
import type { GalleryItem } from '@/features/gallery/types/gallery';
import type { PricingPlan } from '@/features/pricing/types/pricing';
import type { AnnouncementItem } from '@/features/support/announcements/types/announcement';
import type { ContactMessageItem } from '@/features/support/contact-messages/types/contact-message';
import type { NewsletterItem } from '@/features/support/newsletters/types/newsletter';
import type { TicketItem } from '@/features/support/tickets/types/ticket';

const CMS_KEY = ['clinic', 'cms'] as const;
const SUP_KEY = ['clinic', 'support'] as const;

function useResourceCrud<TRow, TCreate extends Record<string, unknown> = Record<string, unknown>>(
  basePath: string,
  rootKey: readonly unknown[],
  segment: string,
) {
  const qc = useQueryClient();
  const qKey = [...rootKey, segment] as const;
  const inv = () => qc.invalidateQueries({ queryKey: qKey });
  return {
    query: useQuery<TRow[]>({
      queryKey: qKey,
      queryFn: () => apiClient.get<TRow[]>(basePath),
    }),
    create: useMutation({ mutationFn: (b: TCreate) => apiClient.post<TRow>(basePath, b), onSuccess: inv }),
    update: useMutation({
      mutationFn: ({ id, ...b }: { id: string } & Partial<TCreate>) => apiClient.patch<TRow>(`${basePath}/${id}`, b),
      onSuccess: inv,
    }),
    remove: useMutation({ mutationFn: (id: string) => apiClient.delete(`${basePath}/${id}`), onSuccess: inv }),
  };
}

export const useCmsBlogs = () => useResourceCrud<BlogPost>('/clinic/cms/blogs', CMS_KEY, 'blogs');

export function useCmsBlog(idOrSlug?: string) {
  return useQuery<BlogPost>({
    queryKey: [...CMS_KEY, 'blogs', idOrSlug || 'first'],
    queryFn: async () => {
      if (idOrSlug) return apiClient.get<BlogPost>(`/clinic/cms/blogs/${idOrSlug}`);
      const all = await apiClient.get<BlogPost[]>('/clinic/cms/blogs');
      if (!all.length) throw new Error('No blog articles available');
      return all[0];
    },
  });
}

export const useCmsBlogCategories = () => useResourceCrud<BlogCategory>('/clinic/cms/blog-categories', CMS_KEY, 'blog-categories');
export const useCmsBlogComments = () => useResourceCrud<BlogComment>('/clinic/cms/blog-comments', CMS_KEY, 'blog-comments');
export const useCmsFaqs = () => useResourceCrud<FaqItem>('/clinic/cms/faqs', CMS_KEY, 'faqs');
export const useCmsPages = () => useResourceCrud<PageItem>('/clinic/cms/pages', CMS_KEY, 'pages');
export const useCmsTestimonials = () => useResourceCrud<TestimonialItem>('/clinic/cms/testimonials', CMS_KEY, 'testimonials');
export const useCmsGallery = () => useResourceCrud<GalleryItem>('/clinic/cms/gallery', CMS_KEY, 'gallery');

export function useCmsPricingPlans() {
  return useQuery<PricingPlan[]>({
    queryKey: [...CMS_KEY, 'pricing'],
    queryFn: () => apiClient.get<PricingPlan[]>('/clinic/cms/pricing'),
  });
}

export const useSupportAnnouncements = () => useResourceCrud<AnnouncementItem>('/clinic/support/announcements', SUP_KEY, 'announcements');
export const useSupportContactMessages = () => useResourceCrud<ContactMessageItem>('/clinic/support/contact-messages', SUP_KEY, 'contact-messages');
export const useSupportNewsletters = () => useResourceCrud<NewsletterItem>('/clinic/support/newsletters', SUP_KEY, 'newsletters');
export const useSupportTickets = () => useResourceCrud<TicketItem>('/clinic/support/tickets', SUP_KEY, 'tickets');
