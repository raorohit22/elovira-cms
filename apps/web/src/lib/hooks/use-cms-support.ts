/**
 * @fileoverview Support Desk React Query Hooks
 * @module lib/hooks/use-cms-support
 * @description Live CRUD hooks for `/clinic/support/*`.
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';
import type { AnnouncementItem } from '@/features/support/announcements/types/announcement';
import type { ContactMessageItem } from '@/features/support/contact-messages/types/contact-message';
import type { NewsletterItem } from '@/features/support/newsletters/types/newsletter';
import type { TicketItem } from '@/features/support/tickets/types/ticket';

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

export const useSupportAnnouncements = () => useResourceCrud<AnnouncementItem>('/clinic/support/announcements', SUP_KEY, 'announcements');
export const useSupportContactMessages = () => useResourceCrud<ContactMessageItem>('/clinic/support/contact-messages', SUP_KEY, 'contact-messages');
export const useSupportNewsletters = () => useResourceCrud<NewsletterItem>('/clinic/support/newsletters', SUP_KEY, 'newsletters');
export const useSupportTickets = () => useResourceCrud<TicketItem>('/clinic/support/tickets', SUP_KEY, 'tickets');
