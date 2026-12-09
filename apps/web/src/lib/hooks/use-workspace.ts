/**
 * @fileoverview Workspace Productivity, Nursing Ops & Communications React Query Hooks
 * @module lib/hooks/use-workspace
 */

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '@/lib/api-client';

export interface WorkspaceContactUser {
  id: string;
  name: string;
  email: string;
  avatar: string;
  role: string;
  status: string;
}

export interface WorkspaceMessage {
  id: string;
  threadId: string;
  portalScope: string;
  senderId: string;
  senderName: string;
  senderRole: string;
  senderAvatar: string;
  recipientId: string;
  recipientName: string;
  recipientRole: string;
  content: string;
  isRead: boolean;
  time: string;
  createdAt: string;
}

export interface NursingNoteRecord {
  id: string;
  patientId?: string | null;
  patientName: string;
  patientBed: string;
  type: string;
  author: string;
  summary: string;
  shift: 'Morning' | 'Afternoon' | 'Evening' | 'Night';
  status: 'Critical' | 'Stable' | 'Monitor' | 'Finalized' | string;
  time: string;
}

export interface CriticalAlertRecord {
  id: string;
  title: string;
  message: string;
  severity: string;
  category: string;
  patientId?: string | null;
  patientName: string;
  mrn?: string | null;
  bed: string;
  isAcknowledged: boolean;
  acknowledgedBy?: string | null;
  time: string;
}

export interface EmailMessageRecord {
  id: string;
  folder: string;
  sender: string;
  from: string;
  to: string;
  cc?: string;
  subject: string;
  preview: string;
  body: string;
  unread: boolean;
  starred: boolean;
  attachments: boolean;
  avatar: string;
  initials: string;
  color?: string;
  time: string;
  date: string;
}

export interface WorkspaceNoteRecord {
  id: string;
  title: string;
  date: string;
  description: string;
  priority: 'Low' | 'Medium' | 'High';
  tag: string;
  assigneeName: string;
  assigneeAvatar: string;
  starred: boolean;
  status: 'Active' | 'Trash';
  category: string;
}

export interface WorkspaceTaskRecord {
  id: string;
  title: string;
  description: string;
  status: string;
  boardStatus: string;
  priority: string;
  budget: string;
  tags: string[];
  assignees: Array<{ name: string; avatar?: string }>;
  tasksCompleted: number;
  tasksTotal: number;
  progress: number;
  isStarred: boolean;
  isCompleted: boolean;
  comments: number;
  attachments: number;
  dueDate: string;
  createdDate: string;
}

export interface CalendarEventRecord {
  id: string;
  title: string;
  description: string;
  start: string;
  end?: string | null;
  allDay: boolean;
  category: string;
  color: string;
  avatars: string[];
}

export interface DirectoryContactRecord {
  id: string;
  name: string;
  avatar: string;
  email: string;
  phone: string;
  role: string;
  status: 'Active' | 'Inactive';
}

const WS_KEY = ['clinic', 'workspace'] as const;

export function useChatContacts() {
  return useQuery<WorkspaceContactUser[]>({
    queryKey: [...WS_KEY, 'chat-contacts'],
    queryFn: () => apiClient.get<WorkspaceContactUser[]>('/clinic/workspace/chat-contacts'),
    staleTime: 60_000,
  });
}

export function useWorkspaceMessages(portalScope?: string, peerId?: string) {
  const params = new URLSearchParams();
  if (portalScope) params.set('portalScope', portalScope);
  if (peerId) params.set('peerId', peerId);
  const qs = params.toString();
  return useQuery<WorkspaceMessage[]>({
    queryKey: [...WS_KEY, 'messages', { portalScope, peerId }],
    queryFn: () =>
      apiClient.get<WorkspaceMessage[]>(`/clinic/workspace/messages${qs ? `?${qs}` : ''}`),
    refetchInterval: 10_000,
  });
}

export function useSendWorkspaceMessage() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiClient.post<WorkspaceMessage>('/clinic/workspace/messages', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'messages'] }),
  });
}

export function useNursingNotes() {
  return useQuery<NursingNoteRecord[]>({
    queryKey: [...WS_KEY, 'nursing-notes'],
    queryFn: () => apiClient.get<NursingNoteRecord[]>('/clinic/workspace/nursing/notes'),
  });
}

export function useCreateNursingNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (payload: Record<string, unknown>) =>
      apiClient.post<NursingNoteRecord>('/clinic/workspace/nursing/notes', payload),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'nursing-notes'] }),
  });
}

export function useDeleteNursingNote() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => apiClient.delete(`/clinic/workspace/nursing/notes/${id}`),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'nursing-notes'] }),
  });
}

export function useCriticalAlerts() {
  return useQuery<CriticalAlertRecord[]>({
    queryKey: [...WS_KEY, 'critical-alerts'],
    queryFn: () => apiClient.get<CriticalAlertRecord[]>('/clinic/workspace/nursing/alerts'),
    refetchInterval: 15_000,
  });
}

export function useAcknowledgeCriticalAlert() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, actorName }: { id: string; actorName?: string }) =>
      apiClient.patch(`/clinic/workspace/nursing/alerts/${id}/acknowledge`, { actorName }),
    onSuccess: () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'critical-alerts'] }),
  });
}

export function useEmails() {
  return useQuery<EmailMessageRecord[]>({
    queryKey: [...WS_KEY, 'emails'],
    queryFn: () => apiClient.get<EmailMessageRecord[]>('/clinic/workspace/emails'),
  });
}

export function useEmailMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'emails'] });
  return {
    createEmail: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/workspace/emails', body),
      onSuccess: inv,
    }),
    updateEmail: useMutation({
      mutationFn: ({ id, ...body }: { id: string; unread?: boolean; starred?: boolean; folder?: string }) =>
        apiClient.patch(`/clinic/workspace/emails/${id}`, body),
      onSuccess: inv,
    }),
    deleteEmail: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/workspace/emails/${id}`),
      onSuccess: inv,
    }),
  };
}

export function useWorkspaceNotes() {
  return useQuery<WorkspaceNoteRecord[]>({
    queryKey: [...WS_KEY, 'notes'],
    queryFn: () => apiClient.get<WorkspaceNoteRecord[]>('/clinic/workspace/notes'),
  });
}

export function useWorkspaceNoteMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'notes'] });
  return {
    createNote: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/workspace/notes', body),
      onSuccess: inv,
    }),
    updateNote: useMutation({
      mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
        apiClient.patch(`/clinic/workspace/notes/${id}`, body),
      onSuccess: inv,
    }),
    deleteNote: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/workspace/notes/${id}`),
      onSuccess: inv,
    }),
  };
}

export function useWorkspaceTasks(kind: 'kanban' | 'todos') {
  return useQuery<WorkspaceTaskRecord[]>({
    queryKey: [...WS_KEY, kind],
    queryFn: () => apiClient.get<WorkspaceTaskRecord[]>(`/clinic/workspace/${kind}`),
  });
}

export function useWorkspaceTaskMutations(kind: 'kanban' | 'todos') {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...WS_KEY, kind] });
  return {
    createTask: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post(`/clinic/workspace/${kind}`, body),
      onSuccess: inv,
    }),
    updateTask: useMutation({
      mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
        apiClient.patch(`/clinic/workspace/${kind}/${id}`, body),
      onSuccess: inv,
    }),
    deleteTask: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/workspace/${kind}/${id}`),
      onSuccess: inv,
    }),
  };
}

export function useCalendarEvents() {
  return useQuery<CalendarEventRecord[]>({
    queryKey: [...WS_KEY, 'calendar'],
    queryFn: () => apiClient.get<CalendarEventRecord[]>('/clinic/workspace/calendar'),
  });
}

export function useCalendarEventMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'calendar'] });
  return {
    createEvent: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/workspace/calendar', body),
      onSuccess: inv,
    }),
    deleteEvent: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/workspace/calendar/${id}`),
      onSuccess: inv,
    }),
  };
}

export function useDirectoryContacts() {
  return useQuery<DirectoryContactRecord[]>({
    queryKey: [...WS_KEY, 'contacts'],
    queryFn: () => apiClient.get<DirectoryContactRecord[]>('/clinic/workspace/contacts'),
  });
}

export function useDirectoryContactMutations() {
  const qc = useQueryClient();
  const inv = () => qc.invalidateQueries({ queryKey: [...WS_KEY, 'contacts'] });
  return {
    createContact: useMutation({
      mutationFn: (body: Record<string, unknown>) => apiClient.post('/clinic/workspace/contacts', body),
      onSuccess: inv,
    }),
    updateContact: useMutation({
      mutationFn: ({ id, ...body }: { id: string } & Record<string, unknown>) =>
        apiClient.patch(`/clinic/workspace/contacts/${id}`, body),
      onSuccess: inv,
    }),
    deleteContact: useMutation({
      mutationFn: (id: string) => apiClient.delete(`/clinic/workspace/contacts/${id}`),
      onSuccess: inv,
    }),
  };
}
